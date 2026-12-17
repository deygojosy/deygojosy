const calendar = document.querySelector('#calendar');
const start = document.querySelector('time').dateTime;
const concertStart = new Date(start);
const canonical = document.querySelector('[rel="canonical"]').href;

function calendarTime(date) {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function calendarText(value) {
    return value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[,;]/g, '\\$&');
}

function foldLine(line) {
    const encoder = new TextEncoder();
    let result = '', length = 0;
    for (const character of line) {
        const bytes = encoder.encode(character).length;
        if (length + bytes > 75) {
            result += '\r\n ';
            length = 1;
        }
        result += character;
        length += bytes;
    }
    return result;
}

if (!Number.isNaN(concertStart.getTime())) {
    const reminder = document.querySelector('#concert-reminder');
    const canRemind = start.includes('T') && concertStart > new Date();
    if (reminder && canRemind) document.querySelector('#reminder-choice').hidden = false;
    calendar.hidden = false;
    calendar.addEventListener('click', () => {
        const lines = [
            'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Deygo Josy//Concerts//FR',
            'BEGIN:VEVENT', 'UID:' + canonical, 'DTSTAMP:' + calendarTime(new Date()),
            start.length === 10 ? 'DTSTART;VALUE=DATE:' + start.replace(/-/g, '') : 'DTSTART:' + calendarTime(concertStart),
            'SUMMARY:' + calendarText(document.querySelector('h1').textContent),
            'LOCATION:' + calendarText(calendar.dataset.location), 'URL:' + canonical,
        ];
        if (canRemind && reminder?.checked) {
            lines.push('BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY',
                'DESCRIPTION:' + calendarText(document.querySelector('h1').textContent), 'END:VALARM');
        }
        lines.push('END:VEVENT', 'END:VCALENDAR');
        const file = new Blob([lines.map(foldLine).join('\r\n') + '\r\n'], {type: 'text/calendar;charset=utf-8'});
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = 'concert-deygo-josy.ics';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    });
}
