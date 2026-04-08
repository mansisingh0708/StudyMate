from django.shortcuts import render, redirect, HttpResponse
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.forms import UserCreationForm
from django.db.models import Q 
from .forms import RoomForm , UserForm
from .models import Room, Topic, Message, Books
# Create your views here.
 
# rooms = [
#     {'id':1, 'name':'Lets learn Python'},
#     {'id':2, 'name':'Design with Figma'},
#     {'id':3, 'name':'Frontend Developers'},
#     {'id':4, 'name':'Backend Developers'},
# ]

def LoginPage(request):
    page = 'login'
    if request.user.is_authenticated:
        return redirect('home')
    
    if request.method == "POST":
        username = request.POST.get('username')
        password = request.POST.get('password') 
                    
        user = authenticate(request, username = username, password = password)    
        
        if user is not None:
            login(request, user)
            return redirect('home')
        else:
            messages.error(request, 'Username or Password does not exist')
    return render(request, 'base/login_register.html',{'page':page})




def LogoutPage(request):
    logout(request)
    return redirect('home')



def RegisterUser(request): 
    form = UserCreationForm()
    if request.method == "POST":
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.username = user.username.lower()
            user.save()
            login(request, user)
            return redirect('home')
        else:
            messages.error(request,'Some error occurred during registration')
    return render(request, 'base/login_register.html', {'form':form})



def home (request):
    q= request.GET.get('q') if request.GET.get('q') != None else ''
    rooms = Room.objects.filter(Q(topic__name__icontains = q)|Q(name__icontains=q))
    room_count = rooms.count()
    topics = Topic.objects.all()[:5]
    room_message = Message.objects.filter(Q(room__topic__name__icontains = q))
    context = {'rooms':rooms,
               'topics':topics,
               'room_count': room_count,
               'room_message':room_message}
    return render(request, 'base/home.html', context)



def room(request, pk):
    room = Room.objects.get(id=pk)
    room_message = room.message_set.all().order_by('-created')
    participants = room.participants.all()
    if request.method == "POST":
        body = request.POST.get('body')
        
        # Violent language filter
        violent_words = ['kill', 'hate', 'stupid', 'idiot', 'abuse', 'violence'] # Simple list for demonstration
        if any(word in body.lower() for word in violent_words):
            # Remove student from class
            room.participants.remove(request.user)
            messages.error(request, 'You have been removed from the class for using violent language.')
            return redirect('home')

        message = Message.objects.create(
            user = request.user,
            room = room,
            body = body
        )
        room.participants.add(request.user)
        return redirect('room', pk = room.id)
        
    context = {'room':room, 'room_message':room_message, 'participants':participants}    
    return render(request, 'base/room.html', context)


def UserProfile(request, pk):
    user = User.objects.get(id =pk)
    rooms = user.room_set.all()
    room_message = user.message_set.all()
    topics = Topic.objects.all()
    context ={'user':user, 'rooms':rooms, 'room_message':room_message, 'topics':topics}
    return render(request, 'base/profile.html', context)



@login_required(login_url='login')
def createRoom(request):
    form = RoomForm()
    topics = Topic.objects.all()
    if request.method =='POST':
        topic_name = request.POST.get('topic')
        topic, created = Topic.objects.get_or_create(name =topic_name)
        
        Room.objects.create(
            host = request.user,
            topic = topic,
            name = request.POST.get('name'),
            description = request.POST.get('description')
        )
        # form = RoomForm(request.POST)
        # if form.is_valid():
        #     room = form.save(commit=False)
        #     room.host = request.user
        #     room.save()
        return redirect('/')
    context ={'form':form , 'topics':topics}
    return render(request, 'base/room_form.html',context)

 
 
 
@login_required(login_url='login')
def UpdateRoom(request, pk):
    room = Room.objects.get(id=pk) 
    form = RoomForm(instance = room)
    topics = Topic.objects.all()
    
    
    if request.user!= room.host:
        return HttpResponse('You are not allowed to perform this operation')
    
    if request.method =='POST':
        topic_name = request.POST.get('topic')
        topic, created = Topic.objects.get_or_create(name = topic_name)
        room.name = request.POST.get('name')
        room.topic = topic
        room.description = request.POST.get('description')
        room.save()
        # form = RoomForm(request.POST, instance=room)
        # if form.is_valid():
        #     form.save()
        return redirect('/')
    context ={'form':form, 'topics':topics, 'room':room}
    return render(request, 'base/room_form.html',context)




@login_required(login_url='login')
def DeleteRoom(request, pk):
    room = Room.objects.get(id = pk)
    
    # if request.user!= room.host:
    #     return HttpResponse('You are not allowed to perform this operation')
    
    if request.method == 'POST':
        room.delete()
        return redirect('home')
    return render(request, 'base/delete.html',{'obj':room})
    
 
    
@login_required(login_url='login')    
def DeleteMessage(request,pk):
    message = Message.objects.get(id = pk)
    
    # if request.user!= message.user:
    #     return HttpResponse('You are not allowed to perform this operation')
    
    if request.method == 'POST':
        message.delete()
        return redirect('room',pk=message.room_id)
    return render(request, 'base/delete.html',{'obj':message})
        
        
@login_required(login_url='login')
def UpdateUser(request):
    user = request.user
    form = UserForm(instance=user)
    if request.method == 'POST':
        form = UserForm(request.POST, instance=user)
        if form.is_valid():
            form.save()
            return redirect('profile',pk=user.id) 
        
    return render(request, 'base/update-user.html',{'form':form})
        


def topicsPage(request):
    q= request.GET.get('q') if request.GET.get('q') != None else ''
    topics = Topic.objects.filter(name__icontains = q)
    return render(request, 'base/topics.html',{'topics':topics})        


def activityPage(request):
      room_message = Message.objects.all()
      return render(request, 'base/activity.html', {'room_message':room_message})      
  
def BooksPage(request):
      books = Books.objects.all()
      context = {'books':books}
      return render(request,'base/book_component.html',context)
  
def BookPage(request, pk):
      book = Books.objects.get(id =pk)
      context = {'book':book}
      return render(request,'base/book.html',context)


def about_us(request):
    """View for the About Us page that outlines website functionalities"""
    return render(request, 'base/about.html')

@login_required(login_url='login')
def buy_book(request, pk):
    book = Books.objects.get(id=pk)
    order = Order.objects.create(customer=request.user, total_price=book.price)
    OrderItem.objects.create(order=order, book=book, price=book.price)
    messages.success(request, f'You have successfully bought {book.name}!')
    return redirect('book', pk=book.id)

  