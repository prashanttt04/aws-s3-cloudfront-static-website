// Modal Functions
const modal = document.getElementById("bookingModal");

function openBooking() {
    modal.style.display = "block";
}

function closeBooking() {
    modal.style.display = "none";
}

// Close modal if user clicks outside of it
window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

// Form Submission
const form = document.getElementById("bookForm");
form.addEventListener("submit", function(e) {
    e.preventDefault();
    
    // Simple feedback animation
    const btn = document.querySelector(".submit-btn");
    btn.innerText = "Booking Confirmed...";
    btn.style.backgroundColor = "#c5a059";
    
    setTimeout(() => {
        alert("Thank you! We have received your booking request. Our team will contact you shortly.");
        closeBooking();
        form.reset();
        btn.innerText = "Request Appointment";
        btn.style.backgroundColor = "#1a1a1a";
    }, 1500);
});

// Smooth scroll for nav links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});