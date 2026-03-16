/**
 * Zall Store - Checkout Logic
 * Handles form validation, invoice generation, and WhatsApp redirect
 */

// ---- Types ----
interface CheckoutData {
    nama: string;
    idMl: string;
    whatsapp: string;
    email: string;
    duration: number;
    price: number;
}

// ---- Constants ----
const WHATSAPP_NUMBER = '62895401426305';

// ---- Helpers ----
function getQueryParam(key: string): string | null {
    const params = new URLSearchParams(window.location.search);
    return params.get(key);
}

function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);
}

function generateInvoiceId(): string {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `ZS-${dateStr}-${rand}`;
}

function getCurrentDateTime(): string {
    const now = new Date();
    return now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

// ---- Validation ----
function validateField(
    inputId: string,
    errorId: string,
    condition: (value: string) => boolean
): boolean {
    const input = document.getElementById(inputId) as HTMLInputElement | null;
    const error = document.getElementById(errorId) as HTMLElement | null;

    if (!input || !error) return false;

    const value = input.value.trim();
    const isValid = condition(value);

    if (!isValid) {
        input.style.borderColor = '#DC2626';
        error.classList.add('show');
    } else {
        input.style.borderColor = '';
        error.classList.remove('show');
    }

    return isValid;
}

function validateForm(): CheckoutData | null {
    const isNameValid = validateField('nama', 'nama-error', (v) => v.length >= 2);
    const isIdValid = validateField('id-ml', 'id-ml-error', (v) => v.length >= 3);
    const isWaValid = validateField('whatsapp', 'whatsapp-error', (v) => /^0[0-9]{9,13}$/.test(v));

    if (!isNameValid || !isIdValid || !isWaValid) {
        return null;
    }

    const nama = (document.getElementById('nama') as HTMLInputElement).value.trim();
    const idMl = (document.getElementById('id-ml') as HTMLInputElement).value.trim();
    const whatsapp = (document.getElementById('whatsapp') as HTMLInputElement).value.trim();
    const email = (document.getElementById('email') as HTMLInputElement)?.value.trim() || '';

    const duration = parseInt(getQueryParam('duration') || '0', 10);
    const price = parseInt(getQueryParam('price') || '0', 10);

    return { nama, idMl, whatsapp, email, duration, price };
}

// ---- Invoice & WhatsApp ----
function generateWhatsAppUrl(data: CheckoutData): string {
    const invoiceId = generateInvoiceId();
    const dateTime = getCurrentDateTime();

    const message = `
━━━━━━━━━━━━━━━━━━
🎮 *ZALL STORE - INVOICE*
━━━━━━━━━━━━━━━━━━

📋 *No. Invoice:* ${invoiceId}
📅 *Tanggal:* ${dateTime}

👤 *DATA PEMBELI:*
• Nama: ${data.nama}
• ID ML: ${data.idMl}
• WhatsApp: ${data.whatsapp}${data.email ? `\n• Email: ${data.email}` : ''}

🛒 *DETAIL PESANAN:*
• Produk: Zall Store Premium Cheat
• Durasi: ${data.duration} Hari
• Total: ${formatCurrency(data.price)}

💳 *Pembayaran:* QRIS

📌 *Mohon kirim bukti pembayaran di chat ini.*

━━━━━━━━━━━━━━━━━━
Terima kasih sudah berbelanja di Zall Store! 🙏
  `.trim();

    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
}

// ---- Initialize ----
function init(): void {
    // Parse query params and display summary
    const duration = getQueryParam('duration');
    const price = getQueryParam('price');

    const durationEl = document.getElementById('summary-duration');
    const priceEl = document.getElementById('summary-price');

    if (durationEl && duration) {
        durationEl.textContent = `${duration} Hari`;
    }

    if (priceEl && price) {
        priceEl.textContent = formatCurrency(parseInt(price, 10));
    }

    // If no params, redirect back
    if (!duration || !price) {
        window.location.href = '/';
        return;
    }

    // Checkout button handler
    const checkoutBtn = document.getElementById('checkout-btn');
    checkoutBtn?.addEventListener('click', () => {
        const data = validateForm();
        if (data) {
            const url = generateWhatsAppUrl(data);
            window.open(url, '_blank');
        } else {
            // Scroll to first error
            const firstError = document.querySelector('.form-error.show');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    });

    // Real-time validation on input
    const inputs = ['nama', 'id-ml', 'whatsapp'];
    inputs.forEach((id) => {
        const input = document.getElementById(id) as HTMLInputElement | null;
        input?.addEventListener('input', () => {
            const errorId = `${id}-error`;
            const error = document.getElementById(errorId);
            if (error?.classList.contains('show')) {
                input.style.borderColor = '';
                error.classList.remove('show');
            }
        });
    });
}

// Run on DOM ready
document.addEventListener('DOMContentLoaded', init);
