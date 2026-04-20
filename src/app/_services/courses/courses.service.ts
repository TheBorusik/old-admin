import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';

export interface CoursesModel {
  Id?: number;
  Name?: string;
  Enabled?: boolean;
  Created?: string;
  Updated?: string;
  CourseType?: string;
  AddingTime?: string;
  StrongCurrencyAccuracy: number;
  StrongCurrencyISO: string;
  StrongCurrencyCode: string;
  WeakCurrencyISO: string;
  WeakCurrencyCode: string;
  Multiplier: number;
  CourseOwner: string;
  StartTime: string;
  NextTime: string;
  Initiator: string;
}

export interface ReferenceModel {
  Id: number;
  Name: string;
  Enabled: boolean;
  Created: string;
  Updated: string;
  CourseType: string;
  Settings: any;
}

enum Command {
  GetAllCourses = 'Courses.GetAll',
  GetActualCourses = 'Courses.GetActual',
  AddCourses = 'Courses.Add',
  UpdateCourses = 'Courses.Update',
  ChangeActivity = 'Courses.ChangeActivity',
  DeleteCourses = 'Courses.Delete',
  GetReferences = 'Courses.GetReferences',
  AddReference = 'Courses.AddReference',
  ChangeRefActivity = 'Courses.ChangeRefActivity',
  DeleteReference = 'Courses.DeleteReference',
}

@Injectable({
  providedIn: 'root'
})
export class CoursesService {

  AllCourses: CoursesModel[] = [];
  AllReferences: ReferenceModel[] = [];

  constructor(private ws: WebSocketService) {
  }

  // region Courses

  // Получение списка актуальных курсов
  GetActualCourses(): Promise<CoursesModel[]> {
    return new Promise<CoursesModel[]>((resolve, reject) => {
      this.ws.Command(Command.GetActualCourses, {}).then(result => {
        resolve(result.CoursesModels);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получение списка курсов
  GetAllCourses(): Promise<CoursesModel[]> {
    return new Promise<CoursesModel[]>((resolve, reject) => {
      this.ws.Command(Command.GetAllCourses, {}).then(result => {
        resolve(result.CoursesModels);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Добавление курса
  AddCourses(Course: CoursesModel): Promise<CoursesModel> {
    return new Promise<CoursesModel>((resolve, reject) => {
      this.ws.Command(Command.AddCourses, Course).then(result => {
        resolve(result.Course);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновление курса
  UpdateCourses(Course: CoursesModel): Promise<CoursesModel> {
    return new Promise<CoursesModel>((resolve, reject) => {
      this.ws.Command(Command.UpdateCourses, Course).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Установка активности курса
  ChangeActivity(Id: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ChangeActivity, {Id}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удаление курса
  DeleteCourses(Id: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.DeleteCourses, {Id}).then(() => {
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region References

  // Получение списка источников курса
  GetReferencesCourses(): Promise<ReferenceModel[]> {
    return new Promise<ReferenceModel[]>((resolve, reject) => {
      this.ws.Command(Command.GetReferences, {}).then(result => {
        resolve(result.CourseReferences);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Добавление источника курса
  AddReferenceCourses(Reference: ReferenceModel): Promise<ReferenceModel> {
    return new Promise<ReferenceModel>((resolve, reject) => {
      this.ws.Command(Command.AddReference, Reference).then(result => {
        resolve(result.ReferenceModel);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Установка активности источника курса
  ChangeRefActivity(Id: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ChangeRefActivity, {Id}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удаление источника курса
  DeleteReferenceCourses(Id: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.DeleteReference, {
        Id
      }).then(() => {
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

}
