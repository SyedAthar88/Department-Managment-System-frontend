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
    Smartphone,
    Lock,
    FileText,
    Upload,
    IdCard,
    UserCheck
} from 'lucide-react';
import { Link } from 'react-router-dom'
import StudentUGForm from '../components/StudentUg';

const Student_Profile = () => {
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({});
    const [successMessage, setSuccessMessage] = useState('');
    const [updateLoading, setUpdateLoading] = useState(false);

    // Password change state
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordErrors, setPasswordErrors] = useState({});
    const [updatingPassword, setUpdatingPassword] = useState(false);

    // Verification modal state
    const [showVerificationModal, setShowVerificationModal] = useState(false);
    const [verificationData, setVerificationData] = useState({
        cnicNumber: '',
        fatherName: '',
        dateOfBirth: '',
        address: ''
    });
    const [verificationErrors, setVerificationErrors] = useState({});
    const [submittingVerification, setSubmittingVerification] = useState(false);

    const API_URL = 'http://localhost:8000/api/user';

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
        setEditForm({ ...userData });
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditForm({ ...userData });
        setSuccessMessage('');
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({ ...prev, [name]: value }));
    };

    // Simple validation for AG number format
    const validateAGNumber = (agNumber) => {
        if (!agNumber) return true; // Optional field
        // Format: YYYY-ag-XXXX (e.g., 2020-ag-9876)
        const pattern = /^\d{4}-ag-\d{4}$/;
        return pattern.test(agNumber);
    };

    const handleSaveProfile = async () => {
        try {
            // Validate AG number before saving
            if (editForm.agNumber && !validateAGNumber(editForm.agNumber)) {
                setError('AG Number must be in format: YYYY-ag-XXXX (e.g., 2020-ag-6543)');
                setTimeout(() => setError(null), 3000);
                return;
            }

            setUpdateLoading(true);
            const token = localStorage.getItem('token') || sessionStorage.getItem('token');

            const updateData = {
                name: editForm.name,
                phone: editForm.phone,
                address: editForm.address,
                program: editForm.program,
                agNumber: editForm.agNumber || null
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

    // Password change handlers
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
        if (passwordErrors[name]) {
            setPasswordErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validatePasswordForm = () => {
        const errors = {};
        if (!passwordData.currentPassword) {
            errors.currentPassword = 'Current password is required';
        }
        if (!passwordData.newPassword) {
            errors.newPassword = 'New password is required';
        } else if (passwordData.newPassword.length < 6) {
            errors.newPassword = 'Password must be at least 6 characters';
        }
        if (!passwordData.confirmPassword) {
            errors.confirmPassword = 'Please confirm your password';
        } else if (passwordData.confirmPassword !== passwordData.newPassword) {
            errors.confirmPassword = 'Passwords do not match';
        }
        return errors;
    };

    const handleUpdatePassword = async () => {
        const errors = validatePasswordForm();
        if (Object.keys(errors).length > 0) {
            setPasswordErrors(errors);
            return;
        }

        try {
            setUpdatingPassword(true);
            const token = localStorage.getItem('token') || sessionStorage.getItem('token');

            const response = await axios.put(`${API_URL}/update-password`, {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                setSuccessMessage('Password updated successfully!');
                setShowPasswordModal(false);
                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });
                setTimeout(() => {
                    setSuccessMessage('');
                }, 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update password');
            setTimeout(() => {
                setError(null);
            }, 3000);
        } finally {
            setUpdatingPassword(false);
        }
    };

    // Verification handlers
    const handleVerificationChange = (e) => {
        const { name, value } = e.target;
        setVerificationData(prev => ({ ...prev, [name]: value }));
        if (verificationErrors[name]) {
            setVerificationErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateVerificationForm = () => {
        const errors = {};
        if (!verificationData.cnicNumber) {
            errors.cnicNumber = 'CNIC number is required';
        } else if (!/^\d{5}-\d{7}-\d{1}$/.test(verificationData.cnicNumber)) {
            errors.cnicNumber = 'CNIC must be in format: 12345-1234567-1';
        }
        if (!verificationData.fatherName) {
            errors.fatherName = 'Father name is required';
        }
        if (!verificationData.dateOfBirth) {
            errors.dateOfBirth = 'Date of birth is required';
        }
        if (!verificationData.address) {
            errors.address = 'Address is required';
        }
        return errors;
    };

    const handleSubmitVerification = async () => {
        const errors = validateVerificationForm();
        if (Object.keys(errors).length > 0) {
            setVerificationErrors(errors);
            return;
        }

        try {
            setSubmittingVerification(true);
            const token = localStorage.getItem('token') || sessionStorage.getItem('token');

            const response = await axios.post(`${API_URL}/submit-verification`, verificationData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                setSuccessMessage(response.data.message);
                setShowVerificationModal(false);
                setVerificationData({
                    cnicNumber: '',
                    fatherName: '',
                    dateOfBirth: '',
                    address: ''
                });
                // Refresh user data
                await fetchUserInformation();
                setTimeout(() => {
                    setSuccessMessage('');
                }, 5000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit verification');
            setTimeout(() => {
                setError(null);
            }, 3000);
        } finally {
            setSubmittingVerification(false);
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

                {/* Error Message */}
                {error && !error.includes('Session') && (
                    <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4 animate-fade-in">
                        <div className="flex items-center">
                            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                            <span className="text-sm text-red-700">{error}</span>
                        </div>
                    </div>
                )}

                {/* Verification Banner */}
                {userData?.verificationStatus !== 'approved' && userData?.role === 'student' && (
                    <div className="mb-6 rounded-lg bg-yellow-50 border border-yellow-200 p-4">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div className="flex items-center">
                                <UserCheck className="h-5 w-5 text-yellow-600 mr-2" />
                                <div>
                                    <p className="text-sm font-medium text-yellow-800">
                                        {userData?.verificationStatus === 'pending' ? 'Verification Pending' : 'Complete Your Profile'}
                                    </p>
                                    <p className="text-xs text-yellow-700">
                                        {userData?.verificationStatus === 'pending'
                                            ? 'Your verification documents are being reviewed by admin.'
                                            : 'Please complete your profile verification to access all features.'}
                                    </p>
                                </div>
                            </div>
                            {userData?.verificationStatus !== 'pending' && (
                                <button
                                    onClick={() => setShowVerificationModal(true)}
                                    className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm"
                                >
                                    Complete Verification
                                </button>
                            )}
                        </div>
                    </div>
                )}


                <Link to='/student/dashboard/ug'
                >
                    <div className="px-4 py-2 text-white rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-sm mb-8">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-2xl font-bold text-white">UG-Form Submission</h1>
                                <p className="text-indigo-100 mt-1">Please fill in all required information accurately</p>
                            </div>
                        </div>
                    </div>
                </Link>


                {/* Profile Header */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 h-32"></div>
                    <div className="relative px-6 pb-6">
                        <div className="flex justify-between items-start flex-wrap gap-4">
                            <div className="relative -mt-16">
                                <div className="h-24 w-24 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 border-4 border-white flex items-center justify-center shadow-lg">
                                    {userData?.avatar ? (
                                        <img src={userData.avatar} alt={userData.name} className="h-full w-full rounded-full object-cover" />
                                    ) : (
                                        <UserCircle className="h-14 w-14 text-white" />
                                    )}
                                </div>
                            </div>
                            <div className="mt-4 flex gap-2">
                                <button
                                    onClick={() => setShowPasswordModal(true)}
                                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all duration-200"
                                >
                                    <Lock className="h-4 w-4" />
                                    Change Password
                                </button>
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
                                    placeholder="Your Full Name"
                                />
                            )}
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Student
                                </span>
                                <span className="text-sm text-gray-500">Enrollment: {userData?.enrollmentNumber || 'Pending'}</span>
                                {userData?.agNumber && (
                                    <span className="text-sm text-gray-500">AG No: {userData?.agNumber}</span>
                                )}
                                {userData?.verificationStatus === 'approved' && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        <CheckCircle className="h-3 w-3 mr-1" />
                                        Verified
                                    </span>
                                )}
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
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">AG Number</label>
                                {!isEditing ? (
                                    <p className="text-gray-900">{userData?.agNumber || 'Not provided'}</p>
                                ) : (
                                    <div>
                                        <input
                                            type="text"
                                            name="agNumber"
                                            value={editForm.agNumber || ''}
                                            onChange={handleInputChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono"
                                            placeholder="e.g., 2020-ag-6543"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            Format: YYYY-ag-XXXX (e.g., 2020-ag-6543)
                                        </p>
                                        <p className="text-xs text-blue-600 mt-1">
                                            Example: 2020-ag-9876
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Academic Information Card */}
                    <div className="bg-white rounded-2xl shadow-xl p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <GraduationCap className="h-5 w-5 text-indigo-600" />
                            Academic Information
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Department</label>
                                <p>Computer Science</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Degree Program</label>
                                {!isEditing ? (
                                    <p className="text-gray-900">{userData?.program || 'BS Computer Science'}</p>
                                ) : (
                                    <select
                                        name="program"
                                        value={editForm.program || 'BS Computer Science'}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    >
                                        <option value="BS Computer Science">BS Computer Science</option>
                                        <option value="BS Information Technology">BS Information Technology</option>
                                        <option value="BS Software Engineering">BS Software Engineering</option>
                                        <option value="BS Data Science">BS Data Science</option>
                                        <option value="BS Artificial Intelligence">BS Artificial Intelligence</option>
                                    </select>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Date of Account Creation</label>
                                <p className="text-gray-900">{new Date(userData?.createdAt).toLocaleDateString() || 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Additional Information Card */}
                    <div className="bg-white rounded-2xl shadow-xl p-6 md:col-span-2">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <BookOpen className="h-5 w-5 text-indigo-600" />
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
                                <p className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${userData?.verificationStatus === 'approved' ? 'bg-green-100 text-green-800' :
                                    userData?.verificationStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                    {userData?.verificationStatus === 'approved' ? 'Verified' :
                                        userData?.verificationStatus === 'pending' ? 'Pending Verification' :
                                            'Not Submitted'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Password Change Modal */}
            {showPasswordModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold text-gray-900">Change Password</h2>
                            <button onClick={() => setShowPasswordModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                                <input
                                    type="password"
                                    name="currentPassword"
                                    value={passwordData.currentPassword}
                                    onChange={handlePasswordChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                />
                                {passwordErrors.currentPassword && (
                                    <p className="text-xs text-red-600 mt-1">{passwordErrors.currentPassword}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                />
                                {passwordErrors.newPassword && (
                                    <p className="text-xs text-red-600 mt-1">{passwordErrors.newPassword}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={passwordData.confirmPassword}
                                    onChange={handlePasswordChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                />
                                {passwordErrors.confirmPassword && (
                                    <p className="text-xs text-red-600 mt-1">{passwordErrors.confirmPassword}</p>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={handleUpdatePassword}
                                disabled={updatingPassword}
                                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {updatingPassword ? 'Updating...' : 'Update Password'}
                            </button>
                            <button
                                onClick={() => setShowPasswordModal(false)}
                                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Verification Modal */}
            {showVerificationModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 my-8">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold text-gray-900">Complete Verification</h2>
                            <button onClick={() => setShowVerificationModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">CNIC Number</label>
                                <input
                                    type="text"
                                    name="cnicNumber"
                                    value={verificationData.cnicNumber}
                                    onChange={handleVerificationChange}
                                    placeholder="12345-1234567-1"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                />
                                {verificationErrors.cnicNumber && (
                                    <p className="text-xs text-red-600 mt-1">{verificationErrors.cnicNumber}</p>
                                )}
                                <p className="text-xs text-gray-500 mt-1">Format: 12345-1234567-1</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Father's Name</label>
                                <input
                                    type="text"
                                    name="fatherName"
                                    value={verificationData.fatherName}
                                    onChange={handleVerificationChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                />
                                {verificationErrors.fatherName && (
                                    <p className="text-xs text-red-600 mt-1">{verificationErrors.fatherName}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                                <input
                                    type="date"
                                    name="dateOfBirth"
                                    value={verificationData.dateOfBirth}
                                    onChange={handleVerificationChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                />
                                {verificationErrors.dateOfBirth && (
                                    <p className="text-xs text-red-600 mt-1">{verificationErrors.dateOfBirth}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Permanent Address</label>
                                <textarea
                                    name="address"
                                    value={verificationData.address}
                                    onChange={handleVerificationChange}
                                    rows="3"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                />
                                {verificationErrors.address && (
                                    <p className="text-xs text-red-600 mt-1">{verificationErrors.address}</p>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={handleSubmitVerification}
                                disabled={submittingVerification}
                                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {submittingVerification ? 'Submitting...' : 'Submit Verification'}
                            </button>
                            <button
                                onClick={() => setShowVerificationModal(false)}
                                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Student_Profile;