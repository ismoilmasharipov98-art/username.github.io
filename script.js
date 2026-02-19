// Маска для телефона
document.addEventListener('DOMContentLoaded', function() {
    // Настройка маски для телефона
    Inputmask({
        mask: '+7 (999) 999-99-99',
        showMaskOnHover: false,
        showMaskOnFocus: true,
        onBeforePaste: function(pastedValue) {
            // Очищаем от лишних символов
            return pastedValue.replace(/\D/g, '');
        },
        onKeyValidation: function(key, result) {
            // Проверка что номер начинается с 7 или 8
            const phone = this.value.replace(/\D/g, '');
            if (phone.length > 0) {
                const firstDigit = phone[0];
                if (firstDigit !== '7' && firstDigit !== '8') {
                    this.value = '';
                    alert('Номер телефона должен начинаться с 7 или 8');
                }
            }
        }
    }).mask(document.getElementById('phone'));
    
    Inputmask({
        mask: '+7 (999) 999-99-99',
        showMaskOnHover: false,
        showMaskOnFocus: true
    }).mask(document.getElementById('recipientPhone'));

    // Установка минимальной даты (сегодня)
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('deliveryDate').min = today;
});

// Валидация телефона
function validatePhone(phone) {
    const digits = phone.replace(/\D/g, '');
    
    // Проверка что не только семерки
    if (/^7+$/.test(digits)) {
        return { valid: false, message: 'Номер не может состоять только из 7' };
    }
    
    // Проверка длины
    if (digits.length !== 11) {
        return { valid: false, message: 'Номер должен содержать 11 цифр' };
    }
    
    // Проверка первой цифры
    if (digits[0] !== '7' && digits[0] !== '8') {
        return { valid: false, message: 'Номер должен начинаться с 7 или 8' };
    }
    
    return { valid: true };
}

// Обработка отправки формы
document.getElementById('orderForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Получаем значения
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value;
    const kg = document.getElementById('kg').value;
    const comment = document.getElementById('comment').value;
    const city = document.getElementById('city').value;
    const street = document.getElementById('street').value;
    const house = document.getElementById('house').value;
    const entrance = document.getElementById('entrance').value;
    const floor = document.getElementById('floor').value;
    const apartment = document.getElementById('apartment').value;
    const deliveryDate = document.getElementById('deliveryDate').value;
    const deliveryTime = document.getElementById('deliveryTime').value;
    const recipientPhone = document.getElementById('recipientPhone').value;

    // Проверка обязательных полей
    if (!name || !phone || !kg || !city || !street || !house || !deliveryDate || !deliveryTime || !recipientPhone) {
        showMessage('Пожалуйста, заполните все обязательные поля', 'error');
        return;
    }

    // Валидация телефонов
    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) {
        showMessage(`Ошибка в номере телефона: ${phoneValidation.message}`, 'error');
        return;
    }

    const recipientValidation = validatePhone(recipientPhone);
    if (!recipientValidation.valid) {
        showMessage(`Ошибка в номере получателя: ${recipientValidation.message}`, 'error');
        return;
    }

    // Формируем сообщение для Telegram
    const message = `
🍓 НОВЫЙ ЗАКАЗ КЛУБНИКИ 🍓

👤 Имя: ${name}
📞 Телефон: ${phone}
📦 Количество: ${kg} кг
📝 Комментарий: ${comment || 'Нет'}

📍 АДРЕС ДОСТАВКИ:
Город: ${city}
Улица: ${street}
Дом: ${house}
Подъезд: ${entrance || 'Не указан'}
Этаж: ${floor || 'Не указан'}
Квартира: ${apartment || 'Не указана'}

📅 Дата доставки: ${deliveryDate}
⏰ Время: ${deliveryTime}
📞 Телефон получателя: ${recipientPhone}

🚚 Доставка: ${kg >= 5 ? 'От 5 кг - по тарифам Яндекс' : 'До 5 кг - стандартная'}`;

    // Отправка в Telegram
    const button = document.querySelector('.submit-btn');
    const originalText = button.textContent;
    button.textContent = 'Отправка...';
    button.disabled = true;

    try {
        const response = await fetch(`https://api.telegram.org/bot${CONFIG.TELEGRAM_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: CONFIG.CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });

        const data = await response.json();

        if (data.ok) {
            showMessage('✅ Заказ успешно отправлен! Мы свяжемся с вами в ближайшее время.', 'success');
            this.reset();
            
            // Очищаем маски телефонов
            document.getElementById('phone').value = '';
            document.getElementById('recipientPhone').value = '';
        } else {
            throw new Error(data.description || 'Ошибка отправки');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showMessage('❌ Ошибка при отправке. Пожалуйста, попробуйте позже или позвоните нам.', 'error');
    } finally {
        button.textContent = originalText;
        button.disabled = false;
    }
});

function showMessage(text, type) {
    const messageDiv = document.getElementById('formMessage');
    messageDiv.textContent = text;
    messageDiv.className = 'form-message ' + type;
    
    setTimeout(() => {
        messageDiv.textContent = '';
        messageDiv.className = 'form-message';
    }, 5000);
}