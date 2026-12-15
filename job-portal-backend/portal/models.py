from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.mail import send_mail

class JobPost(models.Model):
    JOB_TYPES = (
        ('FULL_TIME', 'Full Time'),
        ('PART_TIME', 'Part Time'),
        ('CONTRACT', 'Contract'),
        ('REMOTE', 'Remote'),
    )
    employer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='job_posts', null=True, blank=True)
    employer_email = models.EmailField(default='unknown@example.com')
    title = models.CharField(max_length=200)
    company_name = models.CharField(max_length=200, default='Unknown Company')
    description = models.TextField()
    location = models.CharField(max_length=100)
    job_type = models.CharField(max_length=20, choices=JOB_TYPES, default='FULL_TIME')
    salary_range = models.CharField(max_length=100, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} at {self.company_name}"

class Application(models.Model):
    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('REVIEWED', 'Reviewed'),
        ('SHORTLISTED', 'Shortlisted'),
        ('REJECTED', 'Rejected'),
    )
    applicant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='applications', null=True, blank=True)
    applicant_email = models.EmailField(default='noemail@example.com')
    job = models.ForeignKey(JobPost, on_delete=models.CASCADE, related_name='applications')
    resume_url = models.URLField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    applied_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.applicant_email} - {self.job.title}"

@receiver(post_save, sender=Application)
def application_notifications(sender, instance, created, **kwargs):
    # 1. Notify Employer when a NEW application is created
    if created:
        employer_email = instance.job.employer_email
        if employer_email and employer_email != 'unknown@example.com':
            subject = f'New Application Received for {instance.job.title}'
            message = (
                f'Hello,\n\n'
                f'A new application has been submitted for your job posting "{instance.job.title}" '
                f'at {instance.job.company_name}.\n\n'
                f'Applicant Email: {instance.applicant_email}\n'
                f'Resume: {instance.resume_url or "Not provided"}\n\n'
                f'Log in to your dashboard to review the application.\n\n'
                f'Best regards,\nJobConnect Team'
            )
            send_mail(
                subject, message, 'noreply@jobconnect.com',
                [employer_email],
                fail_silently=False,
            )

    # 2. Notify Applicant when status changes
    if not created:
        if instance.status == 'SHORTLISTED':
            subject = f'Congratulations! You have been shortlisted for {instance.job.title}'
            message = (
                f'Hello,\n\n'
                f'Good news! You have been shortlisted for the position of {instance.job.title} '
                f'at {instance.job.company_name}.\n\n'
                f'The employer will contact you soon.\n\n'
                f'Best regards,\nJobConnect Team'
            )
            send_mail(
                subject, message, 'noreply@jobconnect.com',
                [instance.applicant_email],
                fail_silently=False,
            )
        elif instance.status == 'REJECTED':
            subject = f'Update on your application for {instance.job.title}'
            message = (
                f'Hello,\n\n'
                f'Thank you for applying for {instance.job.title} at {instance.job.company_name}. '
                f'Unfortunately, you were not selected for this role.\n\n'
                f'We wish you the best in your job search.\n\n'
                f'Best regards,\nJobConnect Team'
            )
            send_mail(
                subject, message, 'noreply@jobconnect.com',
                [instance.applicant_email],
                fail_silently=False,
            )