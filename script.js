document.addEventListener('DOMContentLoaded', () => {
    const views = {
        roleSelection: document.getElementById('role-selection-view'),
        formsView: document.getElementById('forms-view'),
        clientDashboard: document.getElementById('client-dashboard-view'),
        freelancerDashboard: document.getElementById('freelancer-dashboard-view'),
    };
    const forms = {
        freelancerLogin: document.getElementById('freelancer-login-form'),
        freelancerSignup: document.getElementById('freelancer-signup-form'),
        clientLogin: document.getElementById('client-login-form'),
        clientSignup: document.getElementById('client-signup-form'),
        jobPostForm: document.getElementById('job-post-form'),
    };

    const freelancerBox = document.getElementById('freelancer-box');
    const clientBox = document.getElementById('client-box');
    const backBtn = document.getElementById('back-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const logoutBtnFreelancer = document.getElementById('logout-btn-freelancer');
    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');
    const jobListContainer = document.getElementById('job-list-container');
    const jobListClient = document.getElementById('job-list-client');
    const showJobFormBtn = document.getElementById('show-job-form');
    const jobFormContainer = document.getElementById('job-form-container');
    const jobPostForm = document.getElementById('job-post-form');

    const navLinks = {
        goToFreelancerLogin: document.getElementById('go-to-freelancer-login'),
        goToFreelancerSignup: document.getElementById('go-to-freelancer-signup'),
        goToClientLogin: document.getElementById('go-to-client-login'),
        goToClientSignup: document.getElementById('go-to-client-signup')
    };

    
    const chatModal = document.getElementById('chat-modal');
    const closeChatBtn = document.getElementById('close-chat');
    const chatTitle = document.getElementById('chat-title');
    const chatMessages = document.getElementById('chat-messages');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    let chatWith = null; 
    let currentView = null;

    const getCurrentUser = () => {
        const userData = localStorage.getItem('currentUser');
        return userData ? JSON.parse(userData) : null;
    };

    const showView = (viewId, formId = null) => {
        const currentUser = getCurrentUser();
        if (currentUser && viewId === 'roleSelection') {
            if (currentUser.role === 'freelancer') {
                showView('freelancerDashboard');
                return;
            } else if (currentUser.role === 'client') {
                showView('clientDashboard');
                return;
            }
        }

        Object.values(views).forEach(v => {
            v.classList.remove('visible-view');
            v.classList.add('hidden-view');
        });

        if (viewId === 'formsView' && formId) {
            views.formsView.classList.remove('hidden-view');
            views.formsView.classList.add('visible-view');
            Object.values(forms).forEach(f => f.classList.add('hidden'));
            forms[formId].classList.remove('hidden');
        } else if (viewId === 'roleSelection') {
            views.roleSelection.classList.remove('hidden-view');
            views.roleSelection.classList.add('visible-view');
        } else if (views[viewId]) {
            views[viewId].classList.remove('hidden-view');
            views[viewId].classList.add('visible-view');
        }

        currentView = viewId;

        if (viewId === 'freelancerDashboard') {
            renderJobsFreelancer();
        }
        if (viewId === 'clientDashboard') {
            renderJobsClient();
        }
    };

    const showMessage = (message, isSuccess = true) => {
        messageText.textContent = message;
        messageBox.classList.remove('hidden', 'bg-red-500', 'bg-green-500');
        if (isSuccess) {
            messageBox.classList.add('bg-green-500');
        } else {
            messageBox.classList.add('bg-red-500');
        }
        setTimeout(() => {
            messageBox.classList.add('hidden');
        }, 15000);
    };

    function openChat(jobIndex, email, username) {
        chatWith = { jobIndex, email, username };
        chatTitle.textContent = `Chat with ${username}`;
        chatModal.classList.remove('hidden');
        renderChatMessages();
    }

    closeChatBtn.addEventListener('click', () => {
        chatModal.classList.add('hidden');
        chatInput.value = '';
        chatMessages.innerHTML = '';
        chatWith = null;
    });

function getChatKey(jobIndex, user) {
    if (user.role === 'client') {
        return `chat_${jobIndex}_client_${chatWith.email}`;
    } else {
        return `chat_${jobIndex}_client_${user.email}`;
    }
}

function renderChatMessages() {
    if (!chatWith) return;
    const currentUser = getCurrentUser();
    const chatKey = getChatKey(chatWith.jobIndex, currentUser);
    let messages = JSON.parse(localStorage.getItem(chatKey) || '[]');
    chatMessages.innerHTML = messages.map(msg => `
        <div class="mb-1">
            <span class="font-semibold ${msg.sender === currentUser.email ? 'text-blue-600' : 'text-gray-700'}">${msg.senderName}:</span>
            <span>${msg.text}</span>
            <span class="text-xs text-gray-400 ml-2">${msg.time}</span>
        </div>
    `).join('');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!chatWith) return;
    const currentUser = getCurrentUser();
    const chatKey = getChatKey(chatWith.jobIndex, currentUser);
    let messages = JSON.parse(localStorage.getItem(chatKey) || '[]');
    messages.push({
        sender: currentUser.email,
        senderName: currentUser.username || currentUser.email,
        text: chatInput.value,
        time: new Date().toLocaleTimeString()
    });
    localStorage.setItem(chatKey, JSON.stringify(messages));
    chatInput.value = '';
    renderChatMessages();
});
       

    const renderJobsFreelancer = () => {
    const jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
    const applications = JSON.parse(localStorage.getItem('applications') || '{}');
    const user = getCurrentUser();
    jobListContainer.innerHTML = '';
    if (jobs.length === 0) {
        jobListContainer.innerHTML = '<p class="text-center text-gray-500">No jobs posted yet. Check back later!</p>';
    } else {
        jobs.slice().reverse().forEach((job, idx) => {
            const realIndex = jobs.length - 1 - idx;
            const skills = job.skills.split(',').map(s => s.trim()).filter(s => s);
            const skillsHtml = skills.map(skill => `<span class="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">${skill}</span>`).join('');
            let applied = false;
            if (user && applications[realIndex]) {
                applied = applications[realIndex].some(app => app.email === user.email);
            }
            const jobCard = `
                <div class="bg-gray-50 p-6 rounded-xl shadow-sm border border-gray-200 mb-4">
                    <h3 class="text-xl font-bold text-gray-800 mb-2">${job.title}</h3>
                    <p class="text-sm text-gray-600 mb-2">${job.description}</p>
                    <div class="flex flex-wrap items-center gap-2 mb-2">
                        <span class="text-sm font-semibold text-emerald-600">₹${job.budget}</span>
                        <span class="text-sm text-gray-500">| Deadline: ${job.deadline}</span>
                    </div>
                    <div class="flex flex-wrap gap-2 mb-4">
                        ${skillsHtml}
                    </div>
                    <button class="apply-btn w-full py-2 px-4 rounded-lg text-white font-semibold bg-blue-600 hover:bg-blue-700 transition" data-job-index="${realIndex}">
                        Apply Now
                    </button>
                    ${applied ? `
                        <button class="message-btn-freelancer w-full mt-2 py-2 px-4 rounded-lg text-white font-semibold bg-green-600 hover:bg-green-700 transition"
                            data-job-index="${realIndex}" data-client-email="client">
                            Message Client
                        </button>
                    ` : ''}
                </div>
            `;
            jobListContainer.innerHTML += jobCard;
        });

        document.querySelectorAll('.apply-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const jobIndex = parseInt(this.getAttribute('data-job-index'));
                const jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
                const job = jobs[jobIndex];
                const user = getCurrentUser();
                if (!user || user.role !== 'freelancer') {
                    showMessage("You must be logged in as a freelancer to apply.", false);
                    return;
                }
                let applications = JSON.parse(localStorage.getItem('applications') || '{}');
                if (!applications[jobIndex]) applications[jobIndex] = [];
                if (applications[jobIndex].some(app => app.email === user.email)) {
                    showMessage("You have already applied for this job.", false);
                    return;
                }
                applications[jobIndex].push({
                    email: user.email,
                    username: user.username || user.email,
                    appliedAt: new Date().toLocaleString()
                });
                localStorage.setItem('applications', JSON.stringify(applications));
                showMessage("Applied successfully!", true);
                renderJobsClient();
                renderJobsFreelancer();
            });
        });

        
        document.querySelectorAll('.message-btn-freelancer').forEach(btn => {
            btn.addEventListener('click', function() {
                const jobIndex = btn.getAttribute('data-job-index');
                
                openChat(jobIndex, "client", "Client");
            });
        });
    }
};

   
    const renderJobsClient = () => {
    const jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
    const applications = JSON.parse(localStorage.getItem('applications') || '{}');
    const currentUser = getCurrentUser();
    jobListClient.innerHTML = '';
    // Only show jobs posted by this client
    const myJobs = jobs.filter(job => job.clientEmail === currentUser.email);
        if (myJobs.length === 0) {
            jobListClient.innerHTML = '<p class="text-center text-gray-500">No jobs posted yet.</p>';
            } else {
            jobs.slice().reverse().forEach((job, idx) => {
                const realIndex = jobs.findIndex(j => j === job);
                const skills = job.skills.split(',').map(s => s.trim()).filter(s => s);
                const skillsHtml = skills.map(skill => `<span class="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">${skill}</span>`).join('');
                let applicantsHtml = '';
                if (applications[realIndex] && applications[realIndex].length > 0) {
                    applicantsHtml = `
                        <div class="mt-2">
                            <span class="font-semibold text-gray-700">Applicants:</span>
                            <ul class="list-disc ml-6 mt-1">
                                ${applications[realIndex].map(app => `
                                    <li>
                                        ${app.username} (${app.email}) 
                                        <span class="text-xs text-gray-400">at ${app.appliedAt}</span>
                                        <button class="message-btn ml-2 px-2 py-1 bg-blue-500 text-white text-xs rounded" 
                                            data-job-index="${realIndex}" data-email="${app.email}" data-username="${app.username}">
                                            Message
                                        </button>
                                    </li>
                                `).join('')}
                            </ul>
                        </div>
                    `;
                }
                const jobCard = `
                    <div class="bg-gray-50 p-6 rounded-xl shadow-sm border border-gray-200 mb-4">
                        <h3 class="text-xl font-bold text-gray-800 mb-2">${job.title}</h3>
                        <p class="text-sm text-gray-600 mb-2">${job.description}</p>
                        <div class="flex flex-wrap items-center gap-2 mb-2">
                            <span class="text-sm font-semibold text-emerald-600">₹${job.budget}</span>
                            <span class="text-sm text-gray-500">| Deadline: ${job.deadline}</span>
                        </div>
                        <div class="flex flex-wrap gap-2 mb-4">
                            ${skillsHtml}
                        </div>
                        ${applicantsHtml}
                    </div>
                `;
                jobListClient.innerHTML += jobCard;
            });
        }
    };

    
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('message-btn')) {
            const jobIndex = e.target.getAttribute('data-job-index');
            const email = e.target.getAttribute('data-email');
            const username = e.target.getAttribute('data-username');
            openChat(jobIndex, email, username);
        }
    });

    showJobFormBtn.addEventListener('click', () => {
        jobFormContainer.classList.toggle('hidden');
        if (!jobFormContainer.classList.contains('hidden')) {
            jobPostForm.reset();
        }
    });

    freelancerBox.addEventListener('click', () => showView('formsView', 'freelancerLogin'));
    clientBox.addEventListener('click', () => showView('formsView', 'clientLogin'));

    backBtn.addEventListener('click', () => showView('roleSelection'));
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        showView('roleSelection');
        showMessage("Logged out successfully.", true);
    });
    logoutBtnFreelancer.addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        showView('roleSelection');
        showMessage("Logged out successfully.", true);
    });

    Object.keys(navLinks).forEach(key => {
    navLinks[key].addEventListener('click', (e) => {
        e.preventDefault();
        if (key === 'goToFreelancerLogin') showView('formsView', 'freelancerLogin');
        if (key === 'goToFreelancerSignup') showView('formsView', 'freelancerSignup');
        if (key === 'goToClientLogin') showView('formsView', 'clientLogin');
        if (key === 'goToClientSignup') showView('formsView', 'clientSignup'); // <-- Make sure this is present!
    });
});

    function getAllUsers() {
        return JSON.parse(localStorage.getItem('users') || '[]');
    }
    function saveAllUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    Object.values(forms).forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formId = form.id;
            if (formId.includes('login')) {
            const email = form.querySelector('input[name="email"]').value;
            const password = form.querySelector('input[name="password"]') ? form.querySelector('input[name="password"]').value : "";
            
            if (!validatePassword(password)) {
                showMessage("Password must be at least 8 characters, include uppercase, lowercase, number, and special character.", false);
                return;
            }
            const role = formId.includes('freelancer') ? 'freelancer' : 'client';
                const users = getAllUsers();
                const foundUser = users.find(u => u.email === email && u.role === role);
                if (!foundUser) {
                    showMessage("Email not registered. Please sign up first.", false);
                    return;
                }
                if (foundUser.password !== password) {
                    showMessage("Incorrect password.", false);
                    return;
                }

            localStorage.setItem('currentUser', JSON.stringify(foundUser));
            showMessage("Logging you in...", true);
            setTimeout(() => {
                if (role === 'freelancer') {
                    showView('freelancerDashboard');
                } else {
                    showView('clientDashboard');
                }
            }, 500);

            } else if (formId.includes('signup')) {
                const email = form.querySelector('input[name="email"]').value;
                const username = form.querySelector('input[name="username"]').value;
                const password = form.querySelector('input[name="password"]').value;
                const confirmPassword = form.querySelector('input[name="password-confirm"]').value;

                if (!validatePassword(password)) {
                showMessage("Password must be at least 8 characters, include uppercase, lowercase, number, and special character.", false);
                return;
            }

                if (password !== confirmPassword) {
                    showMessage("Passwords do not match. Please try again.", false);
                    return;
                }
                
                const role = formId.includes('freelancer') ? 'freelancer' : 'client';
                let users = getAllUsers();
                if (users.some(u => u.email === email && u.role === role)) {
                    showMessage("Email already registered for this role.", false);
                    return;
                }
                const userData = { email, username, password, role };
                users.push(userData);
                saveAllUsers(users);
                localStorage.setItem('currentUser', JSON.stringify(userData));
                showMessage("Account created successfully!", true);
                form.reset();

                setTimeout(() => {
                   if (userData.role === 'freelancer') {
                        showView('freelancerDashboard');
                    } else {
                        showView('clientDashboard');
                    }
                }, 500);
            } else if (formId === 'job-post-form') {
                const title = jobPostForm.querySelector('#job-title').value;
                const description = jobPostForm.querySelector('#job-description').value;
                const budget = jobPostForm.querySelector('#job-budget').value;
                const deadline = jobPostForm.querySelector('#job-deadline').value;
                const skills = jobPostForm.querySelector('#job-skills').value;
                const currentUser = getCurrentUser();

                
                const job = { title, description, budget, deadline, skills, clientEmail: currentUser.email };

                let jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
                jobs.push(job);
                localStorage.setItem('jobs', JSON.stringify(jobs));

                showMessage("Job posted successfully!", true);

                jobPostForm.reset();
                jobFormContainer.classList.add('hidden');
                renderJobsClient();
                renderJobsFreelancer();
            }
        });
    });

    function validatePassword(password) {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(password);
}
    const initialUser = getCurrentUser();
    if (initialUser) {
        if (initialUser.role === 'freelancer') {
            showView('freelancerDashboard');
        } else {
            showView('clientDashboard');
        }
    } else {
        showView('roleSelection');
    }
});


