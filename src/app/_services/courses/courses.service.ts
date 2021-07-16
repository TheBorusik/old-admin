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

  // Получение списка курсов
  GetAllCourses(): Promise<CoursesModel[]> {
    return new Promise<CoursesModel[]>((resolve, reject) => {
      this.ws.Command('GetAllCourses', Command.GetAllCourses, {}).then(result => {
        resolve(result.CoursesModels);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Добавление курса
  AddCourses(Course: CoursesModel): Promise<CoursesModel> {
    return new Promise<CoursesModel>((resolve, reject) => {
      this.ws.Command('AddCourses', Command.AddCourses, Course).then(result => {
        resolve(result.Course);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновление курса
  UpdateCourses(Course: CoursesModel): Promise<CoursesModel> {
    return new Promise<CoursesModel>((resolve, reject) => {
      this.ws.Command('UpdateCourses', Command.UpdateCourses, Course).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Установка активности курса
  ChangeActivity(Id: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('ChangeActivity', Command.ChangeActivity, {Id}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удаление курса
  DeleteCourses(Id: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command('DeleteCourses', Command.DeleteCourses, {Id}).then(() => {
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
      this.ws.Command('GetReferences', Command.GetReferences, {}).then(result => {
        resolve(result.CourseReferences);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Добавление источника курса
  AddReferenceCourses(Reference: ReferenceModel): Promise<ReferenceModel> {
    return new Promise<ReferenceModel>((resolve, reject) => {
      this.ws.Command('AddReference', Command.AddReference, Reference).then(result => {
        resolve(result.ReferenceModel);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Установка активности источника курса
  ChangeRefActivity(Id: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('ChangeRefActivity', Command.ChangeRefActivity, {Id}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удаление источника курса
  DeleteReferenceCourses(Id: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command('DeleteReference', Command.DeleteReference, {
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
