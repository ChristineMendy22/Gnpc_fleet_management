import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../api/api';
import AppLayout from '../layout/AppLayout';
import { toast } from 'react-toastify';
// Replace with your React notification context/hook (e.g., useNotification)
// import { useNotification } from '../contexts/NotificationContext';

const STATUS_OPTIONS = [
  { id: 1, label: 'Available', value: 'available' },
  { id: 2, label: 'In Use', value: 'in_use' },
  { id: 3, label: 'Out of service', value: 'out_of_service' },
  { id: 4, label: 'Maintenance', value: 'maintenance' },
];

const VehicleFormPage = ({ id: propId = null }) => {
  // Supports passing `id` either as a prop or via React Router URL params (/vehicles/:id/edit)
    const { id: paramId } = useParams();
    const vehicleId = propId ?? paramId;
    const isEditMode = Boolean(vehicleId);

    const navigate = useNavigate();

    const [form, setForm] = useState({
        model_name: '',
        status: '', // Initialized to empty string to match the default <option value="">
        assigned_to: '',
        mileage: 0.0,
    });

    const [userOptions, setUserOptions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchInitialData = async () => {
        setLoading(true);
        try {
            const usersResponse = await api.get('auth/users/');
            setUserOptions(usersResponse.data);

            if (isEditMode) {
            const vehicleResponse = await api.get(`vehicles/${vehicleId}/`);
            const data = vehicleResponse.data;
            setForm({
                model_name: data.model_name || '',
                status: data.status || '',
                assigned_to: data.assigned_to ?? '',
                mileage: data.mileage ?? 0.0,
            });
            }
        } catch (error) {
            console.error('Failed to load form data:', error);
        } finally {
            setLoading(false);
        }
        };

        fetchInitialData();
    }, [vehicleId, isEditMode]);

    console.log('User Options:', userOptions);
    

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setForm((prev) => ({
        ...prev,
        [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        // Ensure empty strings for nullable foreign keys/numbers are sent cleanly to Django
        const payload = {
        ...form,
        assigned_to: form.assigned_to === '' ? null : form.assigned_to,
        mileage: form.mileage === '' ? 0.0 : Number(form.mileage),
        };

        try {
        if (!isEditMode) {
            await api.post('vehicles/', payload);
            toast.success('Vehicle created successfully!');
        } else {
            await api.put(`vehicles/${vehicleId}/`, payload);
            // setNotification('Vehicle updated successfully!', true);
            toast.success('Vehicle updated successfully!');
        }
        navigate('/admin');
        } catch (error) {
            console.error('Server validation details:', error.response?.data);
            // setNotification('Failed to submit the form. Please check the inputs.', false);
            toast.error('Failed to submit the form. Please check the inputs.');
            navigate('/admin');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AppLayout title={isEditMode ? 'Edit Vehicle' : 'Create Vehicle'}>
            <div className="overflow-x-auto mt-6 space-y-6">
            <Link
                to="/admin"
                className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to Admin
            </Link>


            <div className="p-4 bg-white border rounded-lg border-gray-200 my-4 shadow-md">
                <form onSubmit={handleSubmit} className="space-y-4 p-2">
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                    <label htmlFor="model_name" className="text-sm font-medium text-gray-700">
                        Model Name:
                    </label>
                    <input
                        id="model_name"
                        name="model_name"
                        value={form.model_name}
                        onChange={handleChange}
                        className="w-full bg-white border border-gray-300 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        placeholder="Enter the Model Name..."
                    />
                    </div>

                    <div className="flex flex-col gap-2">
                    <label htmlFor="status" className="text-sm font-medium text-gray-700">
                        Status:
                    </label>
                    <select
                        id="status"
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                        className="border border-gray-300 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        <option value="">Select Status</option>
                        {!loading &&
                        STATUS_OPTIONS.map((status) => (
                            <option key={status.id} value={status.value}>
                            {status.label}
                            </option>
                        ))}
                    </select>
                    </div>

                    <div className="flex flex-col col-span-2 gap-2">
                    <label htmlFor="assigned_to" className="text-sm font-medium text-gray-700">
                        Assigned To:
                    </label>
                    <select
                        id="assigned_to"
                        name="assigned_to"
                        value={form.assigned_to}
                        onChange={handleChange}
                        className="border border-gray-300 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        <option value="">Select User</option>
                        {!loading &&
                        userOptions.map((user) => (
                            <option key={user.id} value={user.id}>
                            {user.first_name} {user.last_name}
                            </option>
                        ))}
                    </select>
                    </div>

                    <div className="flex flex-col gap-2">
                    <label htmlFor="mileage" className="text-sm font-medium text-gray-700">
                        Mileage:
                    </label>
                    <input
                        id="mileage"
                        type="number"
                        step="any"
                        name="mileage"
                        value={form.mileage}
                        onChange={handleChange}
                        placeholder="Mileage"
                        className="border border-gray-300 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="bg-green-900 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-green-700 disabled:opacity-50"
                >
                    {isEditMode ? 'Update Vehicle' : 'Add Vehicle'}
                </button>
                </form>
            </div>
            </div>
        </AppLayout>
    );
};

export default VehicleFormPage;
