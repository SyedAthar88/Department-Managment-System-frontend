import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    User,
    Mail,
    GraduationCap,
    Calendar,
    MapPin,
    Phone,
    BookOpen,
    Award,
    Edit2,
    Save,
    X,
    AlertCircle,
    CheckCircle,
    Building2,
    UserCircle,
    Briefcase,
    Clock,
    Users,
    FileText
} from 'lucide-react';

const Teacher_Profile = () => {
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({});
    const [successMessage, setSuccessMessage] = useState('');
    const [updateLoading, setUpdateLoading] = useState(false);

    const API_URL = 'http://localhost:8000/api/user';

    // Fetch user information on component mount
    useEffect(() => {
        fetchUserInformation();
    }, []);

    const fetchUserInformation = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token') || sessionStorage.getItem('token');

            if (!token) {
                setError('No authentication token found. Please login again.');
                setLoading(false);
                return;
            }

            const response = await axios.get(`${API_URL}/get-user-information`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data.success) {
                setUserData(response.data.user);
                setEditForm(response.data.user);
                setError(null);
            } else {
                setError(response.data.message || 'Failed to fetch user information');
            }
        } catch (err) {
            console.error('Error fetching user info:', err);
            if (err.response?.status === 401) {
                setError('Session expired. Please login again.');
                setTimeout(() => {
                    window.location.href = '/login';
                }, 2000);
            } else {
                setError(err.response?.data?.message || 'Failed to load profile. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = () => {
        setIsEditing(true);
        setEditForm(userData);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditForm(userData);
        setSuccessMessage('');
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveProfile = async () => {
        try {
            setUpdateLoading(true);
            const token = localStorage.getItem('token') || sessionStorage.getItem('token');

            const updateData = {
                name: editForm.name,
                phone: editForm.phone,
                address: editForm.address,
                department: editForm.department,
                designation: editForm.designation,
                specialization: editForm.specialization
            };

            const response = await axios.put(`${API_URL}/update-profile`, updateData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                setUserData(response.data.user);
                setSuccessMessage('Profile updated successfully!');
                setIsEditing(false);

                setTimeout(() => {
                    setSuccessMessage('');
                }, 3000);
            } else {
                setError(response.data.message || 'Failed to update profile');
            }
        } catch (err) {
            console.error('Error updating profile:', err);
            setError(err.response?.data?.message || 'Failed to update profile. Please try again.');

            setTimeout(() => {
                setError(null);
            }, 3000);
        } finally {
            setUpdateLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 flex items-center justify-center">
                <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full text-center">
                    <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Profile</h3>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">

                {/* Success Message */}
                {successMessage && (
                    <div className="mb-6 rounded-lg bg-green-50 border border-green-200 p-4 animate-fade-in">
                        <div className="flex items-center">
                            <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                            <span className="text-sm text-green-700">{successMessage}</span>
                        </div>
                    </div>
                )}

                {/* Profile Header */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
                    <div className="bg-gradient-to-r from-purple-600 to-indigo-600 h-32"></div>
                    <div className="relative px-6 pb-6">
                        <div className="flex justify-between items-start">
                            <div className="relative -mt-16">
                                <div className="h-24 w-24 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 border-4 border-white flex items-center justify-center shadow-lg">
                                    {userData?.avatar ? (
                                        <img src={userData.avatar} alt={userData.name} className="h-full w-full rounded-full object-cover" />
                                    ) : (
                                        <UserCircle className="h-14 w-14 text-white" />
                                    )}
                                </div>
                            </div>
                            <div className="mt-4">
                                {!isEditing ? (
                                    <button
                                        onClick={handleEditClick}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                        Edit Profile
                                    </button>
                                ) : (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleSaveProfile}
                                            disabled={updateLoading}
                                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200 disabled:opacity-50"
                                        >
                                            {updateLoading ? (
                                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                            ) : (
                                                <Save className="h-4 w-4" />
                                            )}
                                            Save
                                        </button>
                                        <button
                                            onClick={handleCancelEdit}
                                            className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all duration-200"
                                        >
                                            <X className="h-4 w-4" />
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="mt-4">
                            {!isEditing ? (
                                <h1 className="text-2xl font-bold text-gray-900">{userData?.name || userData?.username}</h1>
                            ) : (
                                <input
                                    type="text"
                                    name="name"
                                    value={editForm.name || ''}
                                    onChange={handleInputChange}
                                    className="text-2xl font-bold text-gray-900 border-b-2 border-indigo-500 focus:outline-none bg-transparent"
                                    placeholder="Your Name"
                                />
                            )}
                            <div className="flex items-center gap-2 mt-1">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                    Teacher
                                </span>
                                <span className="text-sm text-gray-500">Employee ID: {userData?.employeeId || 'Pending'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Profile Information Grid */}
                <div className="grid md:grid-cols-2 gap-6">

                    {/* Personal Information Card */}
                    <div className="bg-white rounded-2xl shadow-xl p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <User className="h-5 w-5 text-indigo-600" />
                            Personal Information
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Username</label>
                                <p className="text-gray-900">{userData?.username}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                                <p className="text-gray-900">{userData?.email}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                                {!isEditing ? (
                                    <p className="text-gray-900">{userData?.phone || 'Not provided'}</p>
                                ) : (
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={editForm.phone || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        placeholder="Phone Number"
                                    />
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Address</label>
                                {!isEditing ? (
                                    <p className="text-gray-900">{userData?.address || 'Not provided'}</p>
                                ) : (
                                    <textarea
                                        name="address"
                                        value={editForm.address || ''}
                                        onChange={handleInputChange}
                                        rows="2"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        placeholder="Your Address"
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Professional Information Card */}
                    <div className="bg-white rounded-2xl shadow-xl p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Briefcase className="h-5 w-5 text-indigo-600" />
                            Professional Information
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Department</label>
                                {!isEditing ? (
                                    <p className="text-gray-900">{userData?.department || 'Computer Science'}</p>
                                ) : (
                                    <select
                                        name="department"
                                        value={editForm.department || 'Computer Science'}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    >
                                        <option value="Computer Science">Computer Science</option>
                                        <option value="Information Technology">Information Technology</option>
                                        <option value="Software Engineering">Software Engineering</option>
                                        <option value="Data Science">Data Science</option>
                                        <option value="Artificial Intelligence">Artificial Intelligence</option>
                                    </select>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Designation</label>
                                {!isEditing ? (
                                    <p className="text-gray-900">{userData?.designation || 'Assistant Professor'}</p>
                                ) : (
                                    <select
                                        name="designation"
                                        value={editForm.designation || 'Assistant Professor'}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    >
                                        <option value="Professor">Professor</option>
                                        <option value="Associate Professor">Associate Professor</option>
                                        <option value="Assistant Professor">Assistant Professor</option>
                                        <option value="Lecturer">Lecturer</option>
                                        <option value="Visiting Faculty">Visiting Faculty</option>
                                    </select>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Specialization</label>
                                {!isEditing ? (
                                    <p className="text-gray-900">{userData?.specialization || 'Computer Science'}</p>
                                ) : (
                                    <input
                                        type="text"
                                        name="specialization"
                                        value={editForm.specialization || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        placeholder="e.g., Artificial Intelligence, Data Science"
                                    />
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Qualification</label>
                                <p className="text-gray-900">{userData?.qualification || 'Ph.D. Computer Science'}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Experience</label>
                                <p className="text-gray-900">{userData?.experience || '5+ years'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Additional Information Card */}
                    <div className="bg-white rounded-2xl shadow-xl p-6 md:col-span-2">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <FileText className="h-5 w-5 text-indigo-600" />
                            Additional Information
                        </h2>
                        <div className="grid md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Account Created</label>
                                <p className="text-gray-900">{new Date(userData?.createdAt).toLocaleString()}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Last Updated</label>
                                <p className="text-gray-900">{new Date(userData?.updatedAt).toLocaleString()}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Verification Status</label>
                                <p className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    {userData?.isVerified ? 'Verified' : 'Pending Verification'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="bg-white rounded-2xl shadow-xl p-6 md:col-span-2">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Award className="h-5 w-5 text-indigo-600" />
                            Teaching Statistics
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center p-4 bg-indigo-50 rounded-lg">
                                <Users className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
                                <div className="text-2xl font-bold text-indigo-600">120</div>
                                <div className="text-sm text-gray-600">Total Students</div>
                            </div>
                            <div className="text-center p-4 bg-purple-50 rounded-lg">
                                <BookOpen className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                                <div className="text-2xl font-bold text-purple-600">4</div>
                                <div className="text-sm text-gray-600">Active Courses</div>
                            </div>
                            <div className="text-center p-4 bg-green-50 rounded-lg">
                                <Award className="h-8 w-8 text-green-600 mx-auto mb-2" />
                                <div className="text-2xl font-bold text-green-600">15</div>
                                <div className="text-sm text-gray-600">Publications</div>
                            </div>
                            <div className="text-center p-4 bg-orange-50 rounded-lg">
                                <Clock className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                                <div className="text-2xl font-bold text-orange-600">8</div>
                                <div className="text-sm text-gray-600">Years Experience</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Teacher_Profile;