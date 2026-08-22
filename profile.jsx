// Profile.jsx
import React, { useState } from "react";

export default function Profile() {
  const [editing, setEditing] = useState(false);

  const [profile, setProfile] = useState({
    employeeId: "EMP001",
    name: "Hariharan",
    email: "employee@dayflow.com",
    phone: "9876543210",
    address: "Chennai, Tamil Nadu",
    department: "Human Resources",
    designation: "HR Executive",
    joiningDate: "2026-06-01",
    photo: ""
  });

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];

    if (file) {
      setProfile({
        ...profile,
        photo: URL.createObjectURL(file)
      });
    }
  };

  const saveProfile = () => {
    setEditing(false);
    alert("Profile updated successfully!");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-4xl">

        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            My Profile
          </h1>
          <p className="text-gray-500">
            View and manage your employee information
          </p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow">

          {/* Profile Header */}
          <div className="mb-8 flex items-center justify-between border-b pb-6">
            <div className="flex items-center gap-5">

              <div className="h-24 w-24 overflow-hidden rounded-full bg-gray-200">
                {profile.photo ? (
                  <img
                    src={profile.photo}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-gray-500">
                    {profile.name.charAt(0)}
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-gray-800">
                  {profile.name}
                </h2>
                <p className="text-gray-500">
                  {profile.designation}
                </p>
                <p className="text-sm text-gray-400">
                  {profile.employeeId}
                </p>
              </div>

            </div>

            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
              >
                Edit Profile
              </button>
            )}
          </div>

          {/* Profile Information */}
          <div className="grid gap-6 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Employee ID
              </label>
              <input
                value={profile.employeeId}
                disabled
                className="w-full rounded-lg border bg-gray-100 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Full Name
              </label>
              <input
                value={profile.name}
                disabled
                className="w-full rounded-lg border bg-gray-100 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Email
              </label>
              <input
                value={profile.email}
                disabled
                className="w-full rounded-lg border bg-gray-100 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Phone
              </label>
              <input
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                disabled={!editing}
                className={`w-full rounded-lg border p-3 ${
                  !editing ? "bg-gray-100" : "bg-white"
                }`}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Department
              </label>
              <input
                value={profile.department}
                disabled
                className="w-full rounded-lg border bg-gray-100 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Designation
              </label>
              <input
                value={profile.designation}
                disabled
                className="w-full rounded-lg border bg-gray-100 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Date of Joining
              </label>
              <input
                value={profile.joiningDate}
                disabled
                className="w-full rounded-lg border bg-gray-100 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Address
              </label>
              <textarea
                name="address"
                value={profile.address}
                onChange={handleChange}
                disabled={!editing}
                rows="3"
                className={`w-full rounded-lg border p-3 ${
                  !editing ? "bg-gray-100" : "bg-white"
                }`}
              />
            </div>

          </div>

          {/* Photo Upload */}
          {editing && (
            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Profile Photo
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handlePhoto}
                className="w-full rounded-lg border p-3"
              />
            </div>
          )}

          {/* Buttons */}
          {editing && (
            <div className="mt-8 flex justify-end gap-3 border-t pt-6">

              <button
                onClick={() => setEditing(false)}
                className="rounded-lg border px-5 py-2 text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={saveProfile}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
              >
                Save Changes
              </button>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}