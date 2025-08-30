// Generate random ID function
function generateId() {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

// Simple password hashing function (for demonstration purposes)
function hashPassword(password) {
    return btoa(password); // Base64 encoding
}

// Simple password unhash function
function unhashPassword(hashedPassword) {
    return atob(hashedPassword); // Base64 decoding
}

// Auth state management
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let authusers = JSON.parse(localStorage.getItem("authusers")) || [];

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    if (currentUser) {
        currentUser = authusers.find(user => user.id === currentUser.id) || currentUser;
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
        
        displayAuthUser();
        displayContacts();
        
        if (window.innerWidth >= 768) {
            document.getElementById('RightSec').classList.remove('d-none');
            document.getElementById('RightSec').classList.add('d-flex');
        }
    }
});

// Adjust chat container height based on window size
function adjustChatContainerHeight() {
    const chatContainer = document.getElementById("chatMessages");
    if (chatContainer) {
        chatContainer.style.height = 'auto';
        chatContainer.style.overflowY = 'auto';
    }
}

// Route Guard 
function checkAuth() {
    const protectedRoutes = ['auth.html', 'dashboard.html', 'chat.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (protectedRoutes.includes(currentPage) && !currentUser) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Display authenticated user 
function displayAuthUser() {
    if (currentUser) {
        const userProfileDiv = document.getElementById("userProfile");
        
        userProfileDiv.innerHTML = `
            <div class="profile-header">
                <h6>Welcome, ${currentUser.firstName} ${currentUser.lastName}!</h6>
                <small>Email: ${currentUser.email}</small><br>
                 <small>Contact: ${currentUser.contact}</small>
            </div>
            <div class="d-flex gap-2 mt-2">
                <button onclick="logout()" class="logout-btn">Logout</button>
                <button class="btn btn-primary btn-sm" data-bs-toggle="modal" data-bs-target="#addFriendsModal">
                    <i class="fas fa-user-plus me-1"></i> Manage Contacts
                </button>
            </div>
        `;
    }
}

// Display contacts
function displayContacts() {
    const container = document.getElementById("dynamicUserCards");
    container.innerHTML = "";

    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    const friends = currentUser.friends || [];
    const friendUsers = authusers.filter(user => 
        friends.includes(user.id) && 
        user.id !== currentUser.id
    );

    if (friendUsers.length === 0) {
        container.innerHTML = `
            <div class="text-center text-white py-4">
                <i class="fas fa-user-friends fa-3x mb-3"></i>
                <p>No contacts yet</p>
                <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#addFriendsModal">
                    Add Friends
                </button>
            </div>
        `;
        return;
    }

    friendUsers.forEach(user => {
        const card = document.createElement("div");
        card.className = "chat-card color3_bg bg-opacity-75 rounded p-2 mb-2 text-white";
        card.onclick = () => openChat(user);

        card.innerHTML = `
            <div class="d-flex align-items-center gap-3">
                <img src="images/No Profile Picture Facebook Icon.jpeg" 
                     class="rounded-circle" alt="User" width="40" height="40">
                <div>
                    <div class="fw-semibold">${user.firstName} ${user.lastName}</div>
                    <div class="text-white-50 small">Last seen: Recently</div>
                </div>
            </div>
        `;

        container.appendChild(card);
    });
}

// Show all users in modal
function showAllUsers() {
    if (!currentUser) return;
    
    const container = document.getElementById('allUsersList');
    
    const availableUsers = authusers.filter(user => 
        user.id !== currentUser.id && 
        !(currentUser.friends || []).includes(user.id)
    );
    
    const currentFriends = authusers.filter(user => 
        (currentUser.friends || []).includes(user.id) && 
        user.id !== currentUser.id
    );
    
    let html = '';
    
    if (currentFriends.length > 0) {
        html += `
            <div class="mb-3">
                <h6 class="text-muted mb-2">Your Contacts</h6>
                ${currentFriends.map(user => `
                    <div class="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <strong>${user.firstName} ${user.lastName}</strong>
                            <div class="text-muted small">${user.email}</div>
                        </div>
                        <button class="btn btn-sm btn-danger" onclick="removeFriend('${user.id}')">
                            Remove
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    if (availableUsers.length > 0) {
        html += `
            <div>
                <h6 class="text-muted mb-2">Available Users</h6>
                ${availableUsers.map(user => `
                    <div class="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <strong>${user.firstName} ${user.lastName}</strong>
                            <div class="text-muted small">${user.email}</div>
                        </div>
                        <button class="btn btn-sm btn-primary" onclick="addFriend('${user.id}')">
                            Add
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    if (html === '') {
        html = '<div class="alert alert-info">No users available</div>';
    }
    
    container.innerHTML = html;
}

// Add friend with timestamp
function addFriend(friendId) {
    if (!currentUser) return;
    
    if (!currentUser.friends) {
        currentUser.friends = [];
    }
    
    if (!currentUser.friends.includes(friendId)) {
        currentUser.friends.push(friendId);
        
        if (!currentUser.chatHistory) {
            currentUser.chatHistory = [];
        }
        
        if (!currentUser.chatHistory.find(ch => ch.friendId === friendId)) {
            currentUser.chatHistory.push({
                friendId: friendId,
                addedTimestamp: new Date().toISOString(),
                messages: []
            });
        }
        
        const userIndex = authusers.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            authusers[userIndex] = currentUser;
            localStorage.setItem("authusers", JSON.stringify(authusers));
            localStorage.setItem("currentUser", JSON.stringify(currentUser));
        }
        
        showAllUsers();
        displayContacts();
    }
}

// Remove friend
function removeFriend(friendId) {
    if (!currentUser) return;
    
    if (currentUser.friends) {
        currentUser.friends = currentUser.friends.filter(id => id !== friendId);
        
        if (currentUser.chatHistory) {
            currentUser.chatHistory = currentUser.chatHistory.filter(ch => ch.friendId !== friendId);
        }
        
        const userIndex = authusers.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            authusers[userIndex] = currentUser;
            localStorage.setItem("authusers", JSON.stringify(authusers));
            localStorage.setItem("currentUser", JSON.stringify(currentUser));
        }
        
        if (currentChatUser && currentChatUser.id === friendId) {
            currentChatUser = null;
            document.getElementById('RightSec').classList.add('d-none');
            document.getElementById('RightSec').classList.remove('d-flex');
        }
        
        showAllUsers();
        displayContacts();
    }
}

// Open chat with a user
let currentChatUser = null;
function openChat(user) {
    currentChatUser = user;
    
    document.getElementById("chatUserName").textContent = `${user.firstName} ${user.lastName}`;
    document.getElementById("userStatus").textContent = "Online";
    
    loadChatMessages();
    adjustChatContainerHeight();
    
    if (window.innerWidth < 768) {
        document.getElementById('LeftSec').classList.add('d-none');
        document.getElementById('RightSec').classList.remove('d-none');
        document.getElementById('RightSec').classList.add('d-flex');
    }
}

// Load chat messages with dropdown menu
function loadChatMessages() {
    const chatContainer = document.getElementById("chatMessages");
    chatContainer.innerHTML = "";
    
    if (!currentChatUser || !currentUser) return;
    
    const chatHistory = currentUser.chatHistory?.find(ch => ch.friendId === currentChatUser.id);
    const messages = chatHistory?.messages || [];
    
    messages.forEach(msg => {
        if (msg.isDeleted) return;
        
        const isCurrentUser = msg.senderId === currentUser.id;
        const messageRow = document.createElement("div");
        messageRow.className = `d-flex mb-3 ${isCurrentUser ? 'justify-content-end' : 'justify-content-start'}`;
        
        // Profile picture
        const profileContainer = document.createElement("div");
        profileContainer.className = `d-flex flex-column justify-content-center ${isCurrentUser ? 'ms-2 order-2' : 'me-2 order-1'}`;
        profileContainer.innerHTML = `
            <img src="images/No Profile Picture Facebook Icon.jpeg" 
                 class="rounded-circle" width="32" height="32" alt="User">
        `;
        
        // Message content
        const messageContent = document.createElement("div");
        messageContent.className = `d-flex flex-column ${isCurrentUser ? 'align-items-end order-1' : 'align-items-start order-2'}`;
        messageContent.style.maxWidth = "75%";
        
        const messageBubble = document.createElement("div");
        messageBubble.className = `p-3 rounded-4 ${isCurrentUser ? 'color3_bg text-white' : 'bg-light'}`;
        
        if (isCurrentUser) {
            const messageTime = new Date(msg.timestamp || Date.now());
            const currentTime = new Date();
            const timeDiff = (currentTime - messageTime) / 1000;
            const isWithinTimeLimit = timeDiff <= 20;
            
            messageBubble.innerHTML = `
                <div class="mb-1">${msg.text} ${msg.edited ? '<small class="text-white-50">(edited)</small>' : ''}</div>
                <div class="small text-white-50 text-end">
                    ${formatMessageTime(msg.time)}
                    <div class="dropdown d-inline-block ms-2">
                        <button class="btn btn-sm p-0 text-white-50" data-bs-toggle="dropdown">
                            <i class="fas fa-ellipsis-v"></i>
                        </button>
                        <ul class="dropdown-menu">
                            <li>
                                <a class="dropdown-item ${isWithinTimeLimit && !msg.edited ? '' : 'disabled'}" 
                                   onclick="${isWithinTimeLimit && !msg.edited ? `editMessage('${msg.id}')` : 'return false'}">
                                    <i class="fas fa-edit me-1"></i> Edit
                                    ${!isWithinTimeLimit ? ' (expired)' : msg.edited ? ' (used)' : ''}
                                </a>
                            </li>
                            <li>
                                <a class="dropdown-item" onclick="deleteMessageForMe('${msg.id}')">
                                    <i class="fas fa-trash-alt me-1"></i> Delete for me
                                </a>
                            </li>
                            ${isWithinTimeLimit ? `
                            <li>
                                <a class="dropdown-item" onclick="deleteMessageForAll('${msg.id}')">
                                    <i class="fas fa-trash me-1"></i> Delete for all
                                </a>
                            </li>
                            ` : ''}
                        </ul>
                    </div>
                </div>
            `;
        } else {
            messageBubble.innerHTML = `
                <div class="mb-1">${msg.text} ${msg.edited ? '<small class="text-muted">(edited)</small>' : ''}</div>
                <div class="small text-muted text-end">${formatMessageTime(msg.time)}</div>
            `;
        }
        
        messageContent.appendChild(messageBubble);
        messageRow.appendChild(profileContainer);
        messageRow.appendChild(messageContent);
        chatContainer.appendChild(messageRow);
    });
    
    // Scroll to bottom
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Format time to 12-hour format with AM/PM
function formatMessageTime(timeString) {
    if (!timeString) return '';
    
    if (timeString.includes('AM') || timeString.includes('PM')) {
        return timeString;
    }
    
    const [hours, minutes] = timeString.split(':');
    const hourNum = parseInt(hours);
    const period = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum % 12 || 12;
    
    return `${displayHour}:${minutes} ${period}`;
}

// Delete message for me (soft delete)
function deleteMessageForMe(messageId) {
    if (!currentUser || !currentChatUser) return;
    
    const chatHistory = currentUser.chatHistory?.find(ch => ch.friendId === currentChatUser.id);
    if (!chatHistory) return;
    
    const messageIndex = chatHistory.messages.findIndex(m => m.id === messageId);
    if (messageIndex !== -1) {
        chatHistory.messages[messageIndex].isDeleted = true;
        
        // Update in authusers array
        const userIndex = authusers.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            authusers[userIndex] = currentUser;
            localStorage.setItem("authusers", JSON.stringify(authusers));
            localStorage.setItem("currentUser", JSON.stringify(currentUser));
        }
        
        loadChatMessages();
    }
}

// Delete message for all (soft delete)
function deleteMessageForAll(messageId) {
    if (!currentUser || !currentChatUser) return;
    
    // Find the message and check time limit
    const currentUserChat = currentUser.chatHistory?.find(ch => ch.friendId === currentChatUser.id);
    if (!currentUserChat) return;
    
    const message = currentUserChat.messages.find(m => m.id === messageId);
    if (!message) return;
    
    // Strict 20-second check
    const messageTime = new Date(message.timestamp || Date.now());
    const currentTime = new Date();
    const timeDiff = (currentTime - messageTime) / 1000; // Seconds
    
    if (timeDiff > 20) {
        alert("Cannot delete for everyone after 20 seconds");
        return;
    }
    
    // Delete from current user's chat
    const messageIndex = currentUserChat.messages.findIndex(m => m.id === messageId);
    if (messageIndex !== -1) {
        currentUserChat.messages[messageIndex].isDeleted = true;
    }
    
    // Delete from friend's chat
    const friend = authusers.find(u => u.id === currentChatUser.id);
    if (friend) {
        const friendChat = friend.chatHistory?.find(ch => ch.friendId === currentUser.id);
        if (friendChat) {
            const friendMessageIndex = friendChat.messages.findIndex(m => m.id === messageId);
            if (friendMessageIndex !== -1) {
                friendChat.messages[friendMessageIndex].isDeleted = true;
            }
        }
        
        // Update friend in authusers
        const friendIndex = authusers.findIndex(u => u.id === currentChatUser.id);
        if (friendIndex !== -1) {
            authusers[friendIndex] = friend;
        }
    }
    
    // Update current user
    const userIndex = authusers.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        authusers[userIndex] = currentUser;
    }
    
    localStorage.setItem("authusers", JSON.stringify(authusers));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    loadChatMessages();
}

// Edit message (can only be done once)
function editMessage(messageId) {
    if (!currentUser || !currentChatUser) return;
    
    const chatHistory = currentUser.chatHistory?.find(ch => ch.friendId === currentChatUser.id);
    if (!chatHistory) return;
    
    const message = chatHistory.messages.find(m => m.id === messageId);
    if (!message) return;
    
    const messageTime = new Date(message.timestamp || Date.now());
    const currentTime = new Date();
    const timeDiff = (currentTime - messageTime) / 1000;
    
    if (timeDiff > 20 || message.edited) {
        alert("You can only edit messages within 20 seconds of sending and only once.");
        return;
    }
    
    const newText = prompt("Edit your message:", message.text);
    if (newText !== null && newText.trim() !== "" && newText !== message.text) {
        message.text = newText.trim();
        message.edited = true;
        message.timestamp = new Date().toISOString();
        
        // Update in friend's chat if within time limit
        const friend = authusers.find(u => u.id === currentChatUser.id);
        if (friend && timeDiff <= 20) {
            const friendChat = friend.chatHistory?.find(ch => ch.friendId === currentUser.id);
            if (friendChat) {
                const friendMessage = friendChat.messages.find(m => m.id === messageId);
                if (friendMessage) {
                    friendMessage.text = newText.trim();
                    friendMessage.edited = true;
                    friendMessage.timestamp = new Date().toISOString();
                    
                    const friendIndex = authusers.findIndex(u => u.id === currentChatUser.id);
                    if (friendIndex !== -1) {
                        authusers[friendIndex] = friend;
                    }
                }
            }
        }
        
        // Update current user in authusers
        const userIndex = authusers.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            authusers[userIndex] = currentUser;
            localStorage.setItem("authusers", JSON.stringify(authusers));
            localStorage.setItem("currentUser", JSON.stringify(currentUser));
        }
        
        loadChatMessages();
    }
}

// Send message
function sendMessage() {
    const input = document.getElementById("messageInput");
    const message = input.value.trim();
    
    if (!message) return;
    
    const timestamp = new Date().toISOString();
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const newMessage = {
        id: generateId(),
        senderId: currentUser.id,
        receiverId: currentChatUser.id,
        text: message,
        time: timeString,
        timestamp: timestamp,
        isDeleted: false,
        edited: false
    };
    
    // Find or create chat history
    let chatHistory = currentUser.chatHistory?.find(ch => ch.friendId === currentChatUser.id);
    if (!chatHistory) {
        chatHistory = {
            friendId: currentChatUser.id,
            addedTimestamp: timestamp,
            messages: []
        };
        if (!currentUser.chatHistory) {
            currentUser.chatHistory = [];
        }
        currentUser.chatHistory.push(chatHistory);
    }
    
    // Add message to current user's chat history
    chatHistory.messages.push(newMessage);
    
    // Update friend's chat history
    const friend = authusers.find(user => user.id === currentChatUser.id);
    if (friend) {
        let friendChatHistory = friend.chatHistory?.find(ch => ch.friendId === currentUser.id);
        if (!friendChatHistory) {
            friendChatHistory = {
                friendId: currentUser.id,
                addedTimestamp: timestamp,
                messages: []
            };
            if (!friend.chatHistory) {
                friend.chatHistory = [];
            }
            friend.chatHistory.push(friendChatHistory);
        }
        friendChatHistory.messages.push({
            ...newMessage,
            timestamp: timestamp
        });
        
        // Update friend in authusers
        const friendIndex = authusers.findIndex(u => u.id === currentChatUser.id);
        if (friendIndex !== -1) {
            authusers[friendIndex] = friend;
        }
    }
    
    // Update current user in authusers
    const userIndex = authusers.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        authusers[userIndex] = currentUser;
    }
    
    // Save to localStorage
    localStorage.setItem("authusers", JSON.stringify(authusers));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    
    // Refresh chat and clear input
    loadChatMessages();
    input.value = '';
    input.focus();
}

// Mobile back button
function hideChat() {
    document.getElementById('LeftSec').classList.remove('d-none');
    document.getElementById('RightSec').classList.add('d-none');
    document.getElementById('RightSec').classList.remove('d-flex');
}

// Logout function
function logout() {
    currentUser = null;
    localStorage.removeItem("currentUser");
    window.location.href = 'login.html';
}

// Handle window resize
window.addEventListener('resize', function() {
    if (window.innerWidth >= 768) {
        document.getElementById('LeftSec').classList.remove('d-none');
        document.getElementById('RightSec').classList.remove('d-none');
        document.getElementById('RightSec').classList.add('d-flex');
    } else if (!document.getElementById('LeftSec').classList.contains('d-none')) {
        document.getElementById('RightSec').classList.add('d-none');
        document.getElementById('RightSec').classList.remove('d-flex');
    }
    
    adjustChatContainerHeight();
});

// Signup function
function data() {
    let firstName = document.getElementById('U_name').value;
    let lastName = document.getElementById('U_F_name').value;
    let contact = document.getElementById('S-Contact').value;
    let email = document.getElementById('S-email').value;
    let password = document.getElementById('S_password').value;

    if (!firstName || !contact || !lastName || !email || !password) {
        alert("All fields are mandatory");
        return false;
    }
    else if (contact.length !== 11 || isNaN(contact)) {
        alert("Contact number should be 11 digits");
        return false;
    }
    
    if (authusers.some(u => u.email === email)) {
        alert("Email is already taken. Use another one.");
        return false;
    }

    const user = {
        id: generateId(),
        firstName: firstName,
        lastName: lastName,
        contact: contact,
        email: email,
        password: hashPassword(password),
        friends: [],
        chatHistory: []
    };

    authusers.push(user);
    localStorage.setItem("authusers", JSON.stringify(authusers));
    alert("Account created successfully!");
    return true;
}

// Login function
function onlogin() {
    let email = document.getElementById("L_email").value;
    let password = document.getElementById("L_password").value;

    if (!email || !password) {
        alert("Please fill all the fields");
        return false;
    }

    const user = authusers.find(u => u.email === email);
    
    if (user && password === unhashPassword(user.password)) {
        currentUser = user;
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
        alert("Login successful!");
        window.location.href = "auth.html";
        return false;
    } else {
        alert("Invalid email or password");
        return false;
    }
}

// Password reset function
function onReset() {
    let email = document.getElementById("R-email").value;
    let newPassword = document.getElementById("R-password").value;
    let confirmPassword = document.getElementById("R_c_password").value;

    if (!email || !newPassword || !confirmPassword) {
        alert("All fields are mandatory");
        return false;
    }

    if (newPassword !== confirmPassword) {
        alert("Password and Confirm Password must match");
        return false;
    }

    const userIndex = authusers.findIndex(u => u.email === email);
    if (userIndex === -1) {
        alert("Email not found. Please enter a registered email");
        return false;
    }

    authusers[userIndex].password = hashPassword(newPassword);
    localStorage.setItem("authusers", JSON.stringify(authusers));

    if (currentUser && currentUser.email === email) {
        currentUser.password = hashPassword(newPassword);
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
    }

    alert("Password reset successfully!");
    window.location.href = "login.html";
    return false;
}

// Initialize modal when shown
document.getElementById('addFriendsModal').addEventListener('show.bs.modal', showAllUsers);

// Handle Enter key for sending messages
document.getElementById("messageInput").addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
        sendMessage();
    }
});