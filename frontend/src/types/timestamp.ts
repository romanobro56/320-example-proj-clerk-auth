// ISO 8601 date format: YYYY-MM-DDTHH:mm:ss.sssZ
export type ISO8601Timestamp = `${number}-${number}-${number}T${number}:${number}:${number}.${number}Z`;

export type Timestamp = ISO8601Timestamp;
// Examples for documentation:
// const validTimestamp: ISO8601Timestamp = '2023-04-25T14:30:00.000Z';
// const validDate: DateString = '2023-04-25';
// const validTime: TimeString = '14:30:00'; 