from django.urls import path
from . import views

urlpatterns = [
    path('Login/',views.LoginPage,name = "login"),
    path('Logout/',views.LogoutPage,name = "logout"),  
    path('Register/',views.RegisterUser,name = "register"),  
    
     
    path('', views.home, name = "home"),
    path('room/<str:pk>/', views.room, name = "room"),
    path('profile/<str:pk>', views.UserProfile, name = "profile"),
    
    
    path('create-room/', views.createRoom, name = "create-room"),
    path('update-room/<str:pk>/', views.UpdateRoom, name ="update-room"),
    path('delete-room/<str:pk>/',views.DeleteRoom, name = "delete-room"),
    path('Delete-message/<str:pk>/',views.DeleteMessage, name = "delete-message"),
    
    path('Update-user/',views.UpdateUser, name = "update-user"),
    
    path('topics/',views.topicsPage, name = "topics"),
    path('activity/',views.activityPage, name = "activity"),
    path('about/', views.about_us, name="about"),
    
    
    path('books/',views.BooksPage, name = "books"),
    path('books/<str:pk>/',views.BookPage, name = "book"),
    path('buy-book/<str:pk>/', views.buy_book, name="buy-book")
]
