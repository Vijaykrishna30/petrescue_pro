# Generated migration for feedback model updates

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('pet_rescue_app', '0004_favourite'),
    ]

    operations = [
        # Rename fields
        migrations.RenameField(
            model_name='feedback',
            old_name='subject',
            new_name='title',
        ),
        migrations.RenameField(
            model_name='feedback',
            old_name='message',
            new_name='description',
        ),
        # Add new fields
        migrations.AddField(
            model_name='feedback',
            name='image',
            field=models.ImageField(blank=True, null=True, upload_to='feedback/'),
        ),
        migrations.AddField(
            model_name='feedback',
            name='is_anonymous',
            field=models.BooleanField(default=False),
        ),
        # Add ordering
        migrations.AlterModelOptions(
            name='feedback',
            options={'ordering': ['-created_on']},
        ),
    ]