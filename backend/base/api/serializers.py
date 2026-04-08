from rest_framework import serializers
from base.models import Reviews, Room, Topic, Books, Message, Order, OrderItem
from django.contrib.auth.models import User

class TopicSerializer(serializers.ModelSerializer):
   class Meta:
      model = Topic
      fields = ['id', 'name']
      
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class RoomSerializer(serializers.ModelSerializer):
    host = UserSerializer(read_only=True)
    participants = UserSerializer(many=True, read_only=True)
    
    class Meta: 
        model = Room
        fields = ['id', 'name', 'host', 'topic', 'participants', 'description', 'created', 'updated', 'book']
    
class BookSerializer(serializers.ModelSerializer):
   class Meta:
      model = Books
      fields = ['id', 'name', 'price', 'description', 'image']
      
class ReviewsSerializer(serializers.ModelSerializer):
   class Meta:
      model = Reviews
      fields = ['id', 'body', 'customer', 'date']      
      
   def create(self, validated_data):
       book_id = self.context['book_id']
       request = self.context['request']
       book = Books.objects.get(id =  book_id)
       return Reviews.objects.create(book=book,customer = request.user,**validated_data)

class MessageSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    document = serializers.FileField(required=False)
    
    class Meta:
        model = Message
        fields = ['id', 'user', 'room', 'body', 'image', 'document', 'created']

class OrderItemSerializer(serializers.ModelSerializer):
    book = BookSerializer(read_only=True)
    
    class Meta:
        model = OrderItem
        fields = ['id', 'book', 'quantity', 'price']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    customer = UserSerializer(read_only=True)
    
    class Meta:
        model = Order
        fields = ['id', 'customer', 'created_at', 'total_price', 'is_completed', 'items']