import React, { useRef, useEffect } from 'react';
import { User, HelpCircle, Settings, LogOut, Mail, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProfileDropdown = ({ isOpen, onToggle, user, onLogout }) => {
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        // Only close if dropdown is currently open
        if (isOpen) {
          onToggle(event);
        }
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onToggle]);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Button */}
      <button
        onClick={onToggle}
        className="flex items-center space-x-3 px-4 py-2 rounded-lg bg-white hover:bg-gray-200 transition-colors"
      >
        <div className="w-8 h-8 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <User className="w-5 h-5 text-white" />
          )}
        </div>
        <span className="hidden sm:inline text-sm font-medium text-gray-700">
          {user?.name || 'User'}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden">
          {/* User Info Section */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <User className="w-6 h-6 text-white" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {user?.name || 'User'}
                </p>
                <div className="flex items-center space-x-1 mt-1">
                  <Mail className="w-3 h-3 text-gray-500" />
                  <p className="text-xs text-gray-600 truncate">
                    {user?.email || 'user@example.com'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            {/* View Profile */}
            <Link
              to="/profile"
              className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-100"
              onClick={onToggle}
            >
              <User className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium">View Profile</span>
            </Link>

            {/* Help */}
            <a
              href="#help"
              className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-100"
              onClick={(e) => {
                e.preventDefault();
                console.log('Help clicked');
                onToggle(e);
              }}
            >
              <HelpCircle className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium">Help & Support</span>
            </a>

            {/* Settings */}
            <a
              href="#settings"
              className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-100"
              onClick={(e) => {
                e.preventDefault();
                console.log('Settings clicked');
                onToggle(e);
              }}
            >
              <Settings className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium">Settings</span>
            </a>

            {/* Logout Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onLogout();
              }}
              className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors font-medium"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;