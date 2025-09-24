# from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.parsers import JSONParser
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet
from rest_framework.mixins import ListModelMixin, CreateModelMixin
from base.models import Reviews, Room, Topic, Books
from .serializers import BookSerializer, ReviewsSerializer, RoomSerializer
import io



@api_view(['GET'])
def getRoutes(request):
    routes = [
        'GET/api',
        'GET/api/rooms',
        'GET/api/rooms/:id',
    ]
    return Response(routes)




class RoomList(ListCreateAPIView): #---->generic(concreteclass view)
    queryset = Room.objects.all()
    serializer_class = RoomSerializer

    
      

class GetRooms(APIView):  #---->apiviewclass
    def get(self, request):
        rooms = Room.objects.select_related('topic').all()
        serializer = RoomSerializer(rooms, many= True)
        return Response(serializer.data)  
    def post(self, request):
        serializer= RoomSerializer(data = request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)              
    
 
@api_view(['GET','POST'])  #--->drf basic view class
def get_rooms(request):
    if request.method == 'GET':
        rooms = Room.objects.select_related('topic').all()
        # print(rooms)
        serializer = RoomSerializer(rooms, many= True)
        # print(serializer)
        # print(serializer.data)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer= RoomSerializer(data = request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
        # if serializer.is_valid():
        #     serializer.validated_data
        #     serializer.save() 
        #     return Response("ok")
        # else:
        #     return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


 
class RoomDetail(RetrieveUpdateDestroyAPIView ):
    
    queryset =  Room.objects.all()
    serializer_class = RoomSerializer     

class GetRoom(APIView):
    
    def get(self, request, pk):
     room = get_object_or_404(Room, id=pk)    
     serializer = RoomSerializer(room)
     return Response(serializer.data)
 
 
    def put(self, request,pk):
      room = get_object_or_404(Room, id=pk)   
      serializer = RoomSerializer(instance = room,data = request.data)
      serializer.is_valid(raise_exception=True)
      serializer.save()
      return Response(serializer.data)
    
    def delete(self,request,pk):
     room = get_object_or_404(Room, id=pk) 
     room.delete()
     return Response(status=status.HTTP_204_NO_CONTENT)     
            

@api_view(['GET','PUT','DELETE'])
def get_room(request,pk):
#   try:
#     room = Room.objects.get(id=pk)
#     serializer = RoomSerializer(room, many= False)
#     return Response(serializer.data)
#   except room.DoesNotExist:
#       return Response(status=status.HTTP_404_NOT_FOUND)
  room = get_object_or_404(Room, id=pk)
  if request.method == "GET":
    serializer = RoomSerializer(room, many = False)
    return Response(serializer.data)
  elif request.method == "PUT":
      serializer = RoomSerializer(instance = room,data = request.data)
      serializer.is_valid(raise_exception=True)
      serializer.save()
      return Response(serializer.data)
  elif request.method == "DELETE":
      room.delete()
      return Response(status=status.HTTP_204_NO_CONTENT)
      

 

# @api_view(['GET','POST'])
# def createRoom(request):
#     if request.method == 'POST':
#         json_data = request.body
#         stream = io.BytesIO(json_data)
#         pythondata = JSONParser().parse(stream)
#         serializer = RoomSerializer(data = pythondata)
#         if serializer.is_valid():
#             serializer.save()
#             res = {'msg':'Data created'}
#             return Response(res)


class BookViewSet(ModelViewSet):
    queryset=Books.objects.all()  
    serializer_class=BookSerializer   


# class BookList(ListCreateAPIView):
#     queryset=Books.objects.all()  
#     serializer_class=BookSerializer
    
# class BookDetail(RetrieveUpdateDestroyAPIView):
#     queryset=Books.objects.all()
#     serializer_class=BookSerializer        
    
#-->if certain methods need to be overriden then it can be done here in the viewsets if anyone of viewsets
#have their methods overidden...(lets say in the retrieveupdatedestroy you have certain logic then only 
# that particular item will be deleted ... so while defining this viewset we can include that custom logic inside def destroy method)   
    
    
#this viewsets main job is to reduce the code work we had booklist and bookdetail both containing
#the same queryset and same serializer performing list,post,put,remove these operations combined
#now this viewset will combine all this operation put/patch/post/get in a single class-->but if we want only
#the user to read the details so we use readonlymodelviewset     
             
             
class ReviewsViewSet(ModelViewSet):
     serializer_class= ReviewsSerializer            
             
     def get_queryset(self):
        return Reviews.objects.filter(book_id = self.kwargs['book_pk'])  
          
     def get_serializer_context(self):
        context = super().get_serializer_context()
        context['book_id'] = self.kwargs['book_pk']
        return context  
    
    