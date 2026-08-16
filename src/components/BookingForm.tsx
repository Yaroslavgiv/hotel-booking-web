import { useState, useEffect } from 'react';
import { useMutation } from '@apollo/client';
import { CREATE_BOOKING } from '../graphql/mutations';
import { GET_ROOMS } from '../graphql/queries';
import { BookingService } from '../services/BookingService';
import { useUser } from '../context/useUser';
import { useToast } from '../context/useToast';
import { getErrorMessage } from '../utils/errors';
import './BookingForm.css';

const bookingService = new BookingService();

interface BookingFormProps {
  roomId: string;
  onSuccess?: () => void;
  onBookingCreated?: (email: string) => void;
}

export const BookingForm = ({ roomId, onSuccess, onBookingCreated }: BookingFormProps) => {
  const { user } = useUser();
  const { showToast } = useToast();
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  useEffect(() => {
    // Автозаполнение из профиля пользователя
    if (user) {
      setGuestName(user.name);
      setGuestEmail(user.email);
    }
  }, [user]);

  const [createBooking, { loading }] = useMutation(CREATE_BOOKING);

  const handleCheckAvailability = async () => {
    if (!checkIn || !checkOut) {
      setError('Заполните даты заезда и выезда');
      return;
    }

    setCheckingAvailability(true);
    setError(null);

    try {
      const result = await bookingService.checkAvailability(roomId, checkIn, checkOut);
      if (!result.available) {
        setError(
          `Номер недоступен на указанные даты. Найдено ${result.conflictingBookings.length} конфликтующих бронирований.`
        );
      } else {
        setError(null);
        showToast('Номер доступен на указанные даты!', 'success');
      }
    } catch (error: unknown) {
      setError(getErrorMessage(error, 'Ошибка при проверке доступности'));
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!guestName || !guestEmail || !checkIn || !checkOut) {
      setError('Заполните все поля');
      return;
    }

    try {
      await createBooking({
        variables: {
          input: {
            roomId,
            guestName,
            guestEmail,
            checkIn,
            checkOut,
          },
        },
        refetchQueries: [{ query: GET_ROOMS }],
      });

      showToast('Бронирование успешно создано!', 'success');
      const email = guestEmail;
      setGuestName('');
      setGuestEmail('');
      setCheckIn('');
      setCheckOut('');
      if (onBookingCreated) onBookingCreated(email);
      if (onSuccess) onSuccess();
    } catch (error: unknown) {
      setError(getErrorMessage(error, 'Ошибка при создании бронирования'));
    }
  };

  return (
    <div className="booking-form">
      <h2>Создать бронирование</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="guest-name">Имя гостя:</label>
          <input
            id="guest-name"
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="guest-email">Email гостя:</label>
          <input
            id="guest-email"
            type="email"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            required
          />
        </div>
        <fieldset className="form-group">
          <legend>Даты пребывания:</legend>
          <div className="date-range-inputs">
            <label htmlFor="check-in">Дата заезда</label>
            <input
              id="check-in"
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              required
              placeholder="Дата заезда"
            />
            <span className="date-separator">—</span>
            <label htmlFor="check-out">Дата выезда</label>
            <input
              id="check-out"
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              min={checkIn || new Date().toISOString().split('T')[0]}
              required
              placeholder="Дата выезда"
            />
          </div>
        </fieldset>
        <div className="form-actions">
          <button
            type="button"
            onClick={handleCheckAvailability}
            disabled={checkingAvailability || !checkIn || !checkOut}
            className="check-button"
          >
            {checkingAvailability ? 'Проверка...' : 'Проверить доступность'}
          </button>
          <button type="submit" disabled={loading} className="submit-button">
            {loading ? 'Создание...' : 'Создать бронирование'}
          </button>
        </div>
        {error && <div className="error-message">{error}</div>}
      </form>
    </div>
  );
};
