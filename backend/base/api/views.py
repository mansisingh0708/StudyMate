from rest_framework import viewsets, status, permissions
from rest_framework.views import APIView
from rest_framework.authtoken.models import Token
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Q
from base.models import Room, Message, Topic, Books, Order, OrderItem
from .serializers import (
    RoomSerializer, MessageSerializer, TopicSerializer, 
    BookSerializer, OrderSerializer, UserSerializer
)

class TopicViewSet(viewsets.ModelViewSet):
    queryset = Topic.objects.all()
    serializer_class = TopicSerializer

class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer

    def retrieve(self, request, *args, **kwargs):
        room = self.get_object()
        if room.banned_users.filter(id=request.user.id).exists():
            return Response({'error': 'You are banned from this room.'}, status=status.HTTP_403_FORBIDDEN)
        return super().retrieve(request, *args, **kwargs)

    def get_queryset(self):
        q = self.request.query_params.get('q')
        if q:
            return Room.objects.filter(
                Q(topic__name__icontains=q) | 
                Q(name__icontains=q) | 
                Q(description__icontains=q)
            )
        return Room.objects.all()

    def perform_create(self, serializer):
        serializer.save(host=self.request.user)

    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        room = self.get_object()
        if room.banned_users.filter(id=request.user.id).exists():
            return Response({'error': 'You are banned from this room.'}, status=status.HTTP_403_FORBIDDEN)
        room.participants.add(request.user)
        return Response({'status': 'joined'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def leave(self, request, pk=None):
        room = self.get_object()
        room.participants.remove(request.user)
        return Response({'status': 'left'}, status=status.HTTP_200_OK)

    def destroy(self, request, *args, **kwargs):
        room = self.get_object()
        if room.host != request.user:
            return Response({'error': 'Only the host can delete this room.'}, status=status.HTTP_403_FORBIDDEN)
        return super().destroy(request, *args, **kwargs)

class MessageViewSet(viewsets.ModelViewSet):
    queryset = Message.objects.all()
    serializer_class = MessageSerializer

    def get_queryset(self):
        room_id = self.request.query_params.get('room')
        if room_id:
            return Message.objects.filter(room_id=room_id)
        return Message.objects.all()

    def create(self, request, *args, **kwargs):
        body = request.data.get('body', '')
        if body is None:
            body = ''
        room_id = request.data.get('room')
        room = Room.objects.get(id=room_id)
        
        # Improved moderation filter
        violent_words = [
            'kill', 'hate', 'stupid', 'idiot', 'abuse', 'violence', 
            'bloody', 'fool', 'dumbass', 'bastard', 'hell', 'damn',
            'shut up', 'ugly', 'garbage', 'trash', 'loser'
        ]
        
        if body:
            message_body = body.lower()
            if any(word in message_body for word in violent_words):
                room.banned_users.add(request.user)
                room.participants.remove(request.user)
                return Response(
                    {'error': 'Violent or offensive language detected. You have been banned and removed from the room.'},
                    status=status.HTTP_403_FORBIDDEN
                )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        room.participants.add(request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class BookViewSet(viewsets.ModelViewSet):
    queryset = Books.objects.all()
    serializer_class = BookSerializer

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(customer=self.request.user)

    def create(self, request, *args, **kwargs):
        book_id = request.data.get('book_id')
        book = Books.objects.get(id=book_id)
        order = Order.objects.create(customer=request.user, total_price=book.price)
        OrderItem.objects.create(order=order, book=book, price=book.price)
        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        email = request.data.get('email', '')

        if not username or not password:
            return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.create_user(username=username, password=password, email=email)
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user': UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        user = authenticate(username=username, password=password)
        if user:
            token, _ = Token.objects.get_or_create(user=user)
            return Response({
                'token': token.key,
                'user': UserSerializer(user).data
            })
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

class UserProfileView(APIView):
    def get(self, request, pk):
        try:
            user = User.objects.get(id=pk)
            hosted_rooms = Room.objects.filter(host=user)
            return Response({
                'user': UserSerializer(user).data,
                'rooms': RoomSerializer(hosted_rooms, many=True).data
            })
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)