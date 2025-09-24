from email.policy import default
from django.urls import path
from .import views
from rest_framework.routers import SimpleRouter, DefaultRouter
from rest_framework_nested import routers
from pprint import pprint

router = routers.DefaultRouter()
router.register('books', views.BookViewSet)


book_router = routers.NestedDefaultRouter(router, 'books', lookup= 'book')
book_router.register('reviews', views.ReviewsViewSet, basename='book-reviews')
pprint(router.urls)

urlpatterns = [
    # path('', views.getRoutes),
    path('rooms/',views.RoomList.as_view()),
    path('rooms/<str:pk>/',views.RoomDetail.as_view()),
    
    # path('books/',views.BookList.as_view()),
    # path('books/<str:pk>',views.BookDetail.as_view(),name= "book")    
]
urlpatterns= urlpatterns+ router.urls + book_router.urls

  