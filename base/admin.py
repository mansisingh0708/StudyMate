from django.contrib import admin
from .models import Room, Message, Topic, Books


admin.site.register(Room)
admin.site.register(Message)
admin.site.register(Topic)
admin.site.register(Books)
# Register your models here.
