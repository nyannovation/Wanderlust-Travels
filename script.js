/**
 * Wanderlust Travels - Main Logic
 * Handles Data, Rendering, Forms, and Admin features
 * Updated for PHP/MySQL Backend (cPanel Ready)
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // Helper to show messages
    function showToast(msg) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = msg;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 100);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // 1. PAGE SPECIFIC LOGIC

    // --- DESTINATIONS PAGE ---
    const destGrid = document.getElementById('destinations-grid');
    const filterBtns = document.querySelectorAll('.filter-btn');

    if (destGrid) {
        const renderDestinations = async (category = 'all') => {
            destGrid.innerHTML = '<p>Loading destinations...</p>';
            try {
                const response = await fetch('api.php?action=get_destinations');
                const allDestinations = await response.json();
                
                destGrid.innerHTML = '';
                const filtered = category === 'all' 
                    ? allDestinations 
                    : allDestinations.filter(d => d.category === category);

                if (filtered.length === 0) {
                    destGrid.innerHTML = '<p>No destinations found in this category.</p>';
                    return;
                }

                filtered.forEach(dest => {
                    const card = document.createElement('div');
                    card.className = 'destination-card';
                    card.innerHTML = `
                        <img src="${dest.image}" alt="${dest.title}" class="card-img">
                        <div class="card-content">
                            <div class="card-header">
                                <h3>${dest.title}</h3>
                                <span class="price">${dest.price}</span>
                            </div>
                            <div class="card-meta">
                                <span><i class="far fa-clock"></i> ${dest.days || '5 Days'}</span>
                                <span><i class="fas fa-star"></i> ${dest.rating || '5.0'}</span>
                                <span><i class="fas fa-map-marker-alt"></i> ${dest.category}</span>
                            </div>
                            <a href="booking.html?id=${dest.id}" class="btn btn-primary btn-block">Book This Trip</a>
                        </div>
                    `;
                    destGrid.appendChild(card);
                });
            } catch (err) {
                destGrid.innerHTML = '<p>Error loading destinations.</p>';
                console.error(err);
            }
        };

        // Initial Render
        renderDestinations();

        // Filter Logic
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderDestinations(btn.dataset.filter);
            });
        });
    }

    // --- BOOKING PAGE ---
    const bookingForm = document.getElementById('bookingForm');
    const destSelect = document.getElementById('destination');

    if (destSelect) {
        // Populate Select Dropdown from DB
        fetch('api.php?action=get_destinations')
            .then(res => res.json())
            .then(allDestinations => {
                allDestinations.forEach(dest => {
                    const option = document.createElement('option');
                    option.value = dest.title;
                    option.textContent = `${dest.title} - ${dest.price}`;
                    destSelect.appendChild(option);
                });

                // Pre-select if coming from link
                const urlParams = new URLSearchParams(window.location.search);
                const preselectId = urlParams.get('id');
                if (preselectId) {
                    const target = allDestinations.find(d => d.id == preselectId);
                    if (target) destSelect.value = target.title;
                }
            });
    }

    if (bookingForm) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(bookingForm);
            
            try {
                const response = await fetch('api.php?action=add_booking', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                
                if (result.success) {
                    showToast('Booking submitted successfully!');
                    bookingForm.reset();
                } else {
                    showToast('Error: ' + result.error);
                }
            } catch (err) {
                console.error(err);
                showToast('Error submitting booking.');
            }
        });
    }

    // --- LOGIN PAGE ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(loginForm);

            try {
                const response = await fetch('auth.php?action=login', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                
                if (result.success) {
                    window.location.href = 'admin.html';
                } else {
                    showToast('Login Failed: ' + result.error);
                }
            } catch (err) {
                showToast('Login Error. Please try again.');
            }
        });
    }

    // --- ADMIN DASHBOARD ---
    if (window.location.pathname.includes('admin.html')) {
        
        // Check Session
        const checkSession = async () => {
            const res = await fetch('auth.php?action=get_profile');
            const data = await res.json();
            if (!data.success) {
                window.location.href = 'login.html';
            } else {
                // Populate profile fields
                if (document.getElementById('adminName')) {
                    document.getElementById('adminName').value = data.user.name;
                    document.getElementById('adminEmail').value = data.user.email;
                    document.querySelector('.user-info span').textContent = `Welcome, ${data.user.name}`;
                }
            }
        };
        checkSession();

        // Load Dashboard Data
        const loadDashboard = async () => {
            try {
                const res = await fetch('api.php?action=get_stats');
                const data = await res.json();
                
                document.querySelector('.booking-count').textContent = data.bookings_count;
                document.querySelector('.destination-count').textContent = data.destinations_count;

                const tbody = document.getElementById('bookingsTableBody');
                if (tbody) {
                    tbody.innerHTML = '';
                    if (data.recent_bookings.length === 0) {
                        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">No bookings found.</td></tr>';
                    } else {
                        data.recent_bookings.forEach(b => {
                            const tr = document.createElement('tr');
                            tr.innerHTML = `
                                <td>#${b.id}</td>
                                <td>${b.traveler_name}</td>
                                <td>${b.destination}</td>
                                <td>${b.date}</td>
                                <td><span style="color: orange">Pending</span></td>
                            `;
                            tbody.appendChild(tr);
                        });
                    }
                }
            } catch (err) {
                console.error('Dashboard load error:', err);
            }
        };
        loadDashboard();

        // Add Destination Logic
        const addDestForm = document.getElementById('addDestinationForm');
        if (addDestForm) {
            addDestForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(addDestForm);
                
                try {
                    const res = await fetch('api.php?action=add_destination', {
                        method: 'POST',
                        body: formData
                    });
                    const result = await res.json();
                    if (result.success) {
                        showToast('Destination Added Successfully!');
                        addDestForm.reset();
                        loadDashboard(); // Refresh stats
                    } else {
                        showToast('Error: ' + result.error);
                    }
                } catch (err) {
                    showToast('Error adding destination.');
                }
            });
        }

        // Update Profile Logic
        const updateProfileForm = document.getElementById('updateProfileForm');
        if (updateProfileForm) {
            updateProfileForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(updateProfileForm);
                try {
                    const res = await fetch('auth.php?action=update_profile', {
                        method: 'POST',
                        body: formData
                    });
                    const result = await res.json();
                    if (result.success) {
                        showToast('Profile Updated!');
                        document.querySelector('.user-info span').textContent = `Welcome, ${formData.get('name')}`;
                    } else {
                        showToast('Error: ' + result.error);
                    }
                } catch (err) {
                    showToast('Error updating profile.');
                }
            });
        }

        // Change Password Logic
        const changePasswordForm = document.getElementById('changePasswordForm');
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(changePasswordForm);
                
                if (formData.get('new_password') !== formData.get('confirm_password')) {
                    showToast('New passwords do not match!');
                    return;
                }

                try {
                    const res = await fetch('auth.php?action=change_password', {
                        method: 'POST',
                        body: formData
                    });
                    const result = await res.json();
                    if (result.success) {
                        showToast('Password Changed Successfully!');
                        changePasswordForm.reset();
                    } else {
                        showToast('Error: ' + result.error);
                    }
                } catch (err) {
                    showToast('Error changing password.');
                }
            });
        }

        // Logout Logic
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                await fetch('auth.php?action=logout');
                window.location.href = 'login.html';
            });
        }
    }

    // Global Functions
    window.showTab = function(tabId) {
        document.querySelectorAll('.dashboard-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
        
        document.getElementById(tabId).classList.add('active');
        // Find the link that was clicked
        const clickedLink = Array.from(document.querySelectorAll('.sidebar-menu a')).find(a => a.getAttribute('onclick') && a.getAttribute('onclick').includes(tabId));
        if (clickedLink) clickedLink.classList.add('active');
    };
});
