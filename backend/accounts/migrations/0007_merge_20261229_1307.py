from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0003_user_super_admin_role"),
        ("accounts", "0006_user_first_name_user_last_name"),
    ]

    operations = [
        migrations.AlterField(
            model_name="user",
            name="role",
            field=models.CharField(
                choices=[
                    ("USER", "Regular User"),
                    ("ADMIN", "Administrator"),
                    ("SUPER_ADMIN", "Super Administrator"),
                ],
                default="USER",
                max_length=20,
            ),
        ),
    ]
