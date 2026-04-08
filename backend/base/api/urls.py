from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('rooms', views.RoomViewSet)
router.register('messages', views.MessageViewSet)
router.register('topics', views.TopicViewSet)
router.register('books', views.BookViewSet)
router.register('orders', views.OrderViewSet)

urlpatterns = [
    path('login/', views.LoginView.as_view(), name='login'),
    path('register/', views.RegisterView.as_view(), name='register'),
    path('profile/<str:pk>/', views.UserProfileView.as_view(), name='profile'),
    path('', include(router.urls)),
]