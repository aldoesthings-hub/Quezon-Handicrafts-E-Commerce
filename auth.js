document.addEventListener('DOMContentLoaded', function () {
    const tabLogin = document.getElementById('tabLogin');
    const tabSignup = document.getElementById('tabSignup');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const authTitle = document.getElementById('authTitle');
    const authSubtitle = document.getElementById('authSubtitle');
    const authFooter = document.getElementById('authFooter');
    const linkSignup = document.getElementById('linkSignup');
    const authMessage = document.getElementById('authMessage');

    // IMPORTANT: Replace this with your actual Google Apps Script Web App URL
    const API_URL = 'https://script.google.com/macros/s/AKfycbykfwUHXLTrovcr2pxvmv_PX1wUbPwy25hhsqutUiC3s07YPJiypm95Sa-2sG7G85Z1/exec';

    function showMessage(text, type) {
        authMessage.textContent = text;
        authMessage.className = 'auth-message ' + type;
        authMessage.style.display = 'block';
        setTimeout(() => {
            authMessage.style.display = 'none';
        }, 5000);
    }

    function toggleAuth(mode) {
        if (mode === 'signup') {
            tabLogin.classList.remove('active');
            tabSignup.classList.add('active');
            loginForm.classList.remove('active');
            signupForm.classList.add('active');
            authTitle.textContent = 'Create Account';
            authSubtitle.textContent = 'Join our community of craft lovers';
            authFooter.innerHTML = 'Already have an account? <a id="linkLogin">Sign in here</a>';
            document.getElementById('linkLogin').addEventListener('click', () => toggleAuth('login'));
        } else {
            tabSignup.classList.remove('active');
            tabLogin.classList.add('active');
            signupForm.classList.remove('active');
            loginForm.classList.add('active');
            authTitle.textContent = 'Welcome Back';
            authSubtitle.textContent = 'Please enter your details to sign in';
            authFooter.innerHTML = "Don't have an account? <a id=\"linkSignupTab\">Sign up for free</a>";
            document.getElementById('linkSignupTab').addEventListener('click', () => toggleAuth('signup'));
        }
    }

    if (tabLogin) tabLogin.addEventListener('click', () => toggleAuth('login'));
    if (tabSignup) tabSignup.addEventListener('click', () => toggleAuth('signup'));
    if (linkSignup) linkSignup.addEventListener('click', () => toggleAuth('signup'));

    // Handle Login
    if (loginForm) {
        loginForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            const submitBtn = loginForm.querySelector('button');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Signing in...';

            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    body: JSON.stringify({
                        action: 'login',
                        email: email,
                        password: password
                    })
                });

                const result = await response.json();

                if (result.success) {
                    localStorage.setItem('user', JSON.stringify(result.user));
                    localStorage.setItem('user_email', result.user.email); // Set email for compatibility with orders dashboard
                    showMessage('Login successful! Redirecting...', 'success');
                    setTimeout(() => window.location.href = 'index.html', 1500);
                } else {
                    showMessage(result.error || 'Invalid credentials', 'error');
                }
            } catch (error) {
                console.error('Login error:', error);
                showMessage('Connection error or invalid API URL. Please ensure your Google Script is deployed as a Web App with "Anyone" access.', 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Sign In';
            }
        });
    }

    // Handle Signup
    if (signupForm) {
        signupForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const firstName = document.getElementById('signupFirstName').value;
            const lastName = document.getElementById('signupLastName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('signupConfirmPassword').value;

            if (password !== confirmPassword) {
                showMessage('Passwords do not match', 'error');
                return;
            }

            const submitBtn = signupForm.querySelector('button');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Creating account...';

            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    body: JSON.stringify({
                        action: 'signup',
                        userData: {
                            firstname: firstName,
                            lastname: lastName,
                            email: email,
                            password: password
                        }
                    })
                });

                const result = await response.json();

                if (result.success) {
                    showMessage('Account created successfully! You can now sign in.', 'success');
                    setTimeout(() => toggleAuth('login'), 2000);
                } else {
                    showMessage(result.error || 'Registration failed', 'error');
                }
            } catch (error) {
                console.error('Signup error:', error);
                showMessage('Connection error. Please try again.', 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Create Account';
            }
        });
    }
});
