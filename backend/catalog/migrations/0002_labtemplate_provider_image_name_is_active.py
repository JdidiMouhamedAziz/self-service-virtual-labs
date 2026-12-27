from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("catalog", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="labtemplate",
            name="provider",
            field=models.CharField(
                choices=[("DOCKER", "Docker"), ("PROXMOX", "Proxmox")],
                default="DOCKER",
                max_length=10,
            ),
        ),
        migrations.AddField(
            model_name="labtemplate",
            name="image_name",
            field=models.CharField(default="", max_length=255),
        ),
        migrations.AddField(
            model_name="labtemplate",
            name="is_active",
            field=models.BooleanField(default=True),
        ),
    ]
