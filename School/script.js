
const district = document.getElementById('district');
const block = document.getElementById('block');
const panchayat = document.getElementById('panchayat');
const form = document.getElementById('registrationForm');
const message = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');

// District Google Sheet se load karein
async function loadDistricts() {
    try {
        const response = await fetch('/api/districts');

        if (!response.ok) {
            throw new Error('District लोड नहीं हो सके');
        }

        const districts = await response.json();

        district.innerHTML = '<option value="">जिला चुनें</option>';

        districts.forEach(item => {
            const option = document.createElement('option');
            option.value = item;
            option.textContent = item;
            district.appendChild(option);
        });

    } catch (error) {
        message.textContent = error.message;
        message.style.color = 'red';
    }
}

// Page khulte hi District load hoga
loadDistricts();


// District select karne par Block load hoga
district.addEventListener('change', async () => {
    block.innerHTML = '<option value="">Block चुनें</option>';
    panchayat.innerHTML = '<option value="">पहले Block चुनें</option>';

    block.disabled = true;
    panchayat.disabled = true;

    if (!district.value) return;

    try {
        const response = await fetch(
            `/api/blocks?district=${encodeURIComponent(district.value)}`
        );

        if (!response.ok) {
            throw new Error('Block लोड नहीं हो सके');
        }

        const blocks = await response.json();

        blocks.forEach(item => {
            const option = document.createElement('option');
            option.value = item;
            option.textContent = item;
            block.appendChild(option);
        });

        block.disabled = false;

    } catch (error) {
        message.textContent = error.message;
        message.style.color = 'red';
    }
});


// Block select karne par Panchayat load hoga
block.addEventListener('change', async () => {
    panchayat.innerHTML = '<option value="">Panchayat चुनें</option>';
    panchayat.disabled = true;

    if (!block.value) return;

    try {
        const response = await fetch(
            `/api/panchayats?district=${encodeURIComponent(district.value)}&block=${encodeURIComponent(block.value)}`
        );

        if (!response.ok) {
            throw new Error('Panchayat लोड नहीं हो सके');
        }

        const panchayats = await response.json();

        panchayats.forEach(item => {
            const option = document.createElement('option');
            option.value = item;
            option.textContent = item;
            panchayat.appendChild(option);
        });

        panchayat.disabled = false;

    } catch (error) {
        message.textContent = error.message;
        message.style.color = 'red';
    }
});


// Registration Form Submit
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    message.textContent = '';

    const data = Object.fromEntries(new FormData(form).entries());

    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Registration failed');
        }

        message.textContent = 'पंजीकरण सफलतापूर्वक हो गया!';
        message.style.color = 'green';

        form.reset();

        block.disabled = true;
        panchayat.disabled = true;

        block.innerHTML = '<option value="">पहले जिला चुनें</option>';
        panchayat.innerHTML = '<option value="">पहले Block चुनें</option>';

    } catch (error) {
        message.textContent = error.message;
        message.style.color = 'red';

    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Registration';
    }
});
