from rest_framework import viewsets
from .models import JobPost, Application
from .serializers import JobPostSerializer, ApplicationSerializer
from django.contrib.auth.models import User

class JobPostViewSet(viewsets.ModelViewSet):
    queryset = JobPost.objects.all().order_by('-created_at')
    serializer_class = JobPostSerializer

    def perform_create(self, serializer):
        email = self.request.data.get('employer_email', 'employer@jobconnect.com')
        user, _ = User.objects.get_or_create(username=email, defaults={'email': email})
        serializer.save(employer=user)

class ApplicationViewSet(viewsets.ModelViewSet):
    queryset = Application.objects.all().order_by('-applied_at')
    serializer_class = ApplicationSerializer