from rest_framework import serializers
from .models import Vehicle, VehicleRequest


class VehicleSerializer(serializers.ModelSerializer):
    assigned_to_name = serializers.SerializerMethodField(read_only=True)
    class Meta:
        model = Vehicle
        fields = [
            'id',
            'model_name',
            'status',
            'assigned_to',
            'assigned_to_name',
            'mileage'
        ]   
    def get_assigned_to_name(self, obj):
        return obj.assigned_to.get_full_name() if obj.assigned_to else "Unassigned"
    
class VehicleRequestSerializer(serializers.ModelSerializer):
    assigned_vehicle_name = serializers.CharField(source='assigned_vehicle.model_name', read_only=True)
    assigned_driver_name = serializers.CharField(source='assigned_driver.get_full_name', read_only=True)
    class Meta:
        model = VehicleRequest
        fields = [
            'id',
            'name',
            'department',
            'purpose',
            'from_location',
            'to_location',
            'date',
            'status',
            'assigned_vehicle',
            'assigned_driver',
            'created_by',
            'created_at',
            'updated_at'
        ]