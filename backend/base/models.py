from django.db import models
from django.contrib.auth.models import User
# from docutils.nodes import description
# Create your models here.

class Topic(models.Model):
    name = models.CharField(max_length=200)


    def __str__(self):
        return self.name 
       
class Room(models.Model):
    host =  models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    topic=models.ForeignKey(Topic, on_delete=models.SET_NULL, null=True)
    name = models.CharField(max_length=200)
    description = models.TextField(null=True, blank=True)
    participants = models.ManyToManyField(User, related_name='participants', blank=True)
    banned_users = models.ManyToManyField(User, related_name='banned_rooms', blank=True)
    book = models.ForeignKey('Books', on_delete=models.SET_NULL, null=True, blank=True, related_name='rooms')
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now = True)

    def __str__(self):
        return str(self.name) 
    
    class Meta:
        ordering = ['-updated', '-created']
    
    
    
     
class Message(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    room = models.ForeignKey(Room, on_delete=models.CASCADE)
    body = models.TextField(null=True, blank=True)
    image = models.ImageField(upload_to='messages/', null=True, blank=True)
    document = models.FileField(upload_to='message_documents/', null=True, blank=True)
    updated = models.DateTimeField(auto_now=True)
    created = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-updated', '-created']  
        
        
    def __str__(self):
        if self.body:
            return self.body[0:50] + '...'  # Return first 50 characters of the message
        return "Image message"    
    

class Books(models.Model):
    name = models.CharField(max_length=255)
    price=models.DecimalField(max_digits=6,decimal_places=2)
    description= models.TextField(null=True, blank=True)
    image = models.ImageField(upload_to='books/', null=True, blank=True)
    last_update = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.name
    
    class Meta:
        verbose_name_plural = 'Books'
    
class Reviews(models.Model):
    customer = models.ForeignKey(User, on_delete=models.PROTECT)
    book = models.ForeignKey(Books, on_delete=models.CASCADE, related_name = "reviews")
    body = models.TextField()    
    date = models.DateTimeField(auto_now_add=True)

class Order(models.Model):
    customer = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    is_completed = models.BooleanField(default=False)

    def __str__(self):
        return f"Order {self.id} by {self.customer.username}"

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    book = models.ForeignKey(Books, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=6, decimal_places=2)

    def __str__(self):
        return f"{self.quantity} x {self.book.name}"
    
    