from dataclasses import field
from rest_framework.serializers import ModelSerializer
from rest_framework import serializers
from base.models import Reviews, Room, Topic, Books

class TopicSerializer(serializers.ModelSerializer):
   class Meta:
      model = Topic
      fields = ['name']
      
class RoomSerializer(serializers.ModelSerializer):
   class Meta: 
    model = Room
    fields = ['id','name','host','topic']
    
    
class BookSerializer(serializers.ModelSerializer):
   class Meta:
      model = Books
      fields = ['name','price','description']
      
class ReviewsSerializer(serializers.ModelSerializer):
   class Meta:
      model = Reviews
      fields = ['id','body']      
      
   def create(self, validated_data):
       book_id = self.context['book_id']
       request = self.context['request']
       book = Books.objects.get(id =  book_id)
       return Reviews.objects.create(book=book,customer = request.user,**validated_data)