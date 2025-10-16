# pet_rescue_app/permissions.py
from rest_framework.permissions import BasePermission

class IsAdminRole(BasePermission):
    """
    Allows access only to users with role == 'admin'.
    """
    def has_permission(self, request, view):
        user = request.user
        return bool(user and getattr(user, "role", None) == "admin")
