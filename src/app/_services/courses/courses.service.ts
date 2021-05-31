import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CoursesService {

  constructor() { }

// Courses.AddReference - пополнение справочника
//
// Запрос
//
// CourseType string - название источника курса (VISA/Центробанк/Manual)
// Settings JObject - настройки интеграции для курса
//
// {
//   "CourseType" : "Manual"
//
// }
//
//   "CommandResult": {
//     "Result": {
//       "ReferenceModel": {
//         "Id": 1,
//         "Enabled": false,
//         "Created": "2021-05-26T12:33:31.8439207+00:00",
//         "Name": null,
//         "Updated": "2021-05-26T12:33:31.8439207+00:00",
//         "CourseType": "Manual",
//         "Settings": {}
//       }
//     },
//     "ResultCode": "Success"
//   }
//
//   Courses.GetReferences - получение списка возможных источников курса
//
//   Без входящих параметров
//
//      "Result": {
//       "CourseReferences": [
//         {
//           "Id": 1,
//           "Enabled": false,
//           "Created": "2021-05-26T12:33:31.8439207+00:00",
//           "Name": null,
//           "Updated": "2021-05-26T12:33:31.8439207+00:00",
//           "CourseType": "Manual",
//           "Settings": {}
//         }
//       ]
//     },
//     "ResultCode": "Success"
//   }
//
//
//   Courses.DeleteReference - удаление записи об источнике
//   Id long
//
//   {
//   "Id" : 1
// }
//
//    "CommandResult": {
//     "Result": {},
//     "ResultCode": "Success"
//   }
//
//
//   Courses.Add - добавление курса
//
//   {
//     "StrongCurrencyISO" : "USD",
//     "StrongCurrencyCode" : 840,
//     "WeakCurrencyISO" : "RUB",
//     "WeakCurrencyCode" : 643,
//     "Multiplier" : 72.5,
//     "CourseType" : "IN",
//     "CourseOwner" : "Manual",
//     "StartTime" : "2021-05-26T12:33:31.8439207+00:00",
//     "Initiator" : "User@mail.ru"
// }
//
//  "CommandResult": {
//     "Result": {
//       "Course": {
//         "Id": 1,
//         "Enabled": false,
//         "Created": "2021-05-26T13:03:30.4765677+00:00",
//         "Name": null,
//         "Updated": "2021-05-26T13:03:30.4765677+00:00",
//         "StrongCurrencyISO": "USD",
//         "StrongCurrencyCode": "840",
//         "WeakCurrencyISO": "RUB",
//         "WeakCurrencyCode": "643",
//         "Multiplier": 72,
//         "CourseType": "IN",
//         "CourseOwner": "Manual",
//         "StartTime": "2021-05-26T12:33:31.8439207+00:00",
//         "Initiator": "User@mail.ru",
//         "AddingTime": "2021-05-26T13:03:30.3598382+00:00"
//       }
//     },
//     "ResultCode": "Success"
//   }
//
//   Courses.GetAll - получение списка курсов
// без входных параметров
// "CommandResult": {
//     "Result": {
//       "CoursesModels": [
//         {
//           "Id": 1,
//           "Enabled": false,
//           "Created": "2021-05-26T13:03:30.4765677+00:00",
//           "Name": null,
//           "Updated": "2021-05-26T13:03:30.4765677+00:00",
//           "StrongCurrencyISO": "USD",
//           "StrongCurrencyCode": "840",
//           "WeakCurrencyISO": "RUB",
//           "WeakCurrencyCode": "643",
//           "Multiplier": 72,
//           "CourseType": "IN",
//           "CourseOwner": "Manual",
//           "StartTime": "2021-05-26T12:33:31.8439207+00:00",
//           "Initiator": "User@mail.ru",
//           "AddingTime": "2021-05-26T13:03:30.3598382+00:00"
//         }
//       ]
//     },
//     "ResultCode": "Success"
//   }
//
//   Courses.Update
// {
//    "Id" : 1,
//     "StrongCurrencyISO" : "USD",
//     "StrongCurrencyCode" : 840,
//     "WeakCurrencyISO" : "RUB",
//     "WeakCurrencyCode" : 643,
//     "Multiplier" : 80,
//     "CourseType" : "IN",
//     "CourseOwner" : "Manual",
//     "StartTime" : "2021-05-26T12:33:31.8439207+00:00",
//     "Initiator" : "User@mail.ru"
//
// }
//
//   "CommandResult": {
//     "Result": {
//       "Model": {
//         "Id": 1,
//         "Enabled": false,
//         "Created": "2021-05-26T13:03:30.476567",
//         "Name": null,
//         "Updated": "2021-05-26T13:15:07.8259063+00:00",
//         "StrongCurrencyISO": "USD",
//         "StrongCurrencyCode": "840",
//         "WeakCurrencyISO": "RUB",
//         "WeakCurrencyCode": "643",
//         "Multiplier": 80,
//         "CourseType": "IN",
//         "CourseOwner": "Manual",
//         "StartTime": "2021-05-26T12:33:31.8439207+00:00",
//         "Initiator": "User@mail.ru",
//         "AddingTime": "2021-05-26T13:15:07.8172177+00:00"
//       }
//     },
//     "ResultCode": "Success"
//   }
//
//   Courses.Delete
//
//   { "Id" : 1 }
//
//  "CommandResult": {
//     "Result": {},
//     "ResultCode": "Success"
//   }
}
