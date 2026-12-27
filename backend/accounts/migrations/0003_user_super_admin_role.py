from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0002_quota"),
    ]

    operations = [
        migrations.AlterField(
            model_name="user",
            name="role",
            field=models.CharField(
                choices=[
                    ("ADMIN", "Administrator"),
                    ("SUPER_ADMIN", "Super Administrator"),
                    ("USER", "Regular User"),
                ],
                default="USER",
                max_length=20,
            ),
        ),
    ]
