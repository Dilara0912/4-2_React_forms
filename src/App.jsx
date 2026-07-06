import { useState } from 'react'
import './App.css'

function App() { // f-й комп-т, вернет JSX-разметку
  // Состояние data для хранения начальных записей - массива объектов
  const [data, setData] = useState([
    { date: '2019-07-20', distance: 5.7 },
    { date: '2019-07-19', distance: 14.2 },
    { date: '2019-07-18', distance: 3.4 },
  ]);

  // Состояния для полей формы (контролируемые): дата и км
  const [date, setDate] = useState('');
  const [distance, setDistance] = useState('');

  // Преобразование даты из "ДД.ММ.ГГГГ" в "ГГГГ-ММ-ДД" (для внутреннего хранения)
  const parseDate = (str) => {
    const parts = str.split('.'); // разбивает строку по точке на массив из трёх частей: [день, месяц, год]
    if (parts.length !== 3) return null;
    const day = parts[0].padStart(2, '0'); // обавляет ведущий ноль, если день или месяц однозначные (например, "5" станет "05")
    const month = parts[1].padStart(2, '0');
    const year = parts[2];
    return `${year}-${month}-${day}`; // Возвращаем строку в формате год-месяц-день
  };

  // Обратное преобразование для отображения пользователю
  const formatDate = (iso) => {
    const parts = iso.split('-'); // разбивает по дефису, получаем [год, месяц, день]
    return `${parts[2]}.${parts[1]}.${parts[0]}`; // собираем в нужном порядке
  };

  // Обработчик отправки формы - добавить
  const handleSubmit = (e) => { // вызывается при отправке формы (клик на OK или Enter)
    e.preventDefault();

    const trimmedDate = date.trim(); //  убирает лишние пробелы в начале и конце строки
    const dist = parseFloat(distance.trim()); // преобразует строку в число с плавающей точкой (например, "5.7" → 5.7). Если строка не число, вернёт NaN

    if (!trimmedDate || isNaN(dist) || dist < 0) { // Проверка валидности
      alert('Введите корректные данные');
      return;
    }

    // ISO-формат (международный стандарт ISO 8601)- от больших единиц к малым (Год — Месяц — День)
    const isoDate = parseDate(trimmedDate); // Преобразуем введённую дату в ISO-формат
    if (!isoDate) {
      alert('Неверный формат даты. Используйте ДД.ММ.ГГГГ');
      return;
    }

    // Проверяем, есть ли уже запись с такой датой
    // data — массив объектов, каждый из которых содержит поле date (дата в ISO-формате YYYY-MM-DD)
    // isoDate — строка с датой, которую мы ищем (например, "2026-07-06")
    // Если функция возвращает true для какого-то элемента, findIndex останавливается и возвращает индекс этого элемента в массиве (начиная с 0).
    // Если ни один элемент не подошёл, возвращается -1
    const existingIndex = data.findIndex(item => item.date === isoDate);
    let newData;

    if (existingIndex !== -1) {
      // Если дата уже есть – суммируем километры
      newData = data.map((item, index) =>
        index === existingIndex
          ? { ...item, distance: item.distance + dist } // для нужного индекса создаём новый объект 
          : item                                        // Для остальных элементов оставляем как есть
      );
    } else {
      // Если записи нет, добавляем новую запись  в конец массива через [...data, newItem]
      newData = [...data, { date: isoDate, distance: dist }];
    }

    // Сортируем по дате (новые сверху)
    // если a.date больше b.date (то есть дата a более поздняя, чем b) → возвращаем -1 → значит, a ставим перед b
    newData.sort((a, b) => (a.date > b.date ? -1 : 1));


    setData(newData); // Обновляем состояние data новым массивом
    setDate('');  // Очищаем поля формы (сбрасываем состояния date и distance в пустые строки)
    setDistance('');
  };

  // Удаление записи по дате
  const handleDelete = (dateToDelete) => { // принимает дату записи, которую нужно удалить
    const newData = data.filter(item => item.date !== dateToDelete); // создаёт новый массив, в котором остаются только те записи, у которых дата не равна удаляемой
    setData(newData); // Обновляем состояние
  };

  return (
    <div className="container">
      <div className="form-container">
        {/* Форма с контролируемыми полями */}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="date">Дата (ДД.ММ.ГГ)</label>
              <input
                type="text"
                id="date"
                placeholder="20.07.2019"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="distance">Пройдено км</label>
              <input
                type="number"
                id="distance"
                placeholder="5.7"
                step="0.1"
                min="0"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="submit-btn">OK</button>
          </div>
        </form>
      </div>

      <div className="data-table">
        <div className="table-header">
          <div className="col-date">Дата (ДД.ММ.ГГ)</div>
          <div className="col-distance">Пройдено км</div>
          <div className="col-actions">Действия</div>
        </div>

        <div className="table-body">
          {data.length === 0 ? (
            <div className="empty-state">Нет данных о тренировках</div>
          ) : (
            data.map((item) => (
              <div className="table-row" key={item.date}>
                <div className="col-date">{formatDate(item.date)}</div>
                <div className="col-distance">{item.distance}</div>
                <div className="col-actions">
                  <button
                    className="action-btn delete-btn"
                    title="Удалить"
                    onClick={() => handleDelete(item.date)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;