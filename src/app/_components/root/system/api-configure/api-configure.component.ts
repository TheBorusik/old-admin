import {AfterViewInit, Component, OnInit} from '@angular/core';
import {AdminAreaService, Api} from '../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-api-configure',
  templateUrl: './api-configure.component.html',
  styleUrls: ['./api-configure.component.scss']
})
export class ApiConfigureComponent implements OnInit, AfterViewInit {
  Apis: Api[];

  displayedColumns: string[] = ['Id', 'Json', 'Action'];
  dataSource = new MatTableDataSource<Api>();
  // @ViewChild(MatSort, {static: true}) sort: MatSort;


  message: string;

  constructor(public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'apiConfig';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/api_config');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getApis();
        clearInterval(interval);
      }
    }, 100);
  }

  getApis() {
    this.message = 'Getting Api...';
    this.admin.getApis().then(resolve => {
      resolve.forEach(object => {
        object.Json = JSON.stringify(object.Json, null, 2);
      });
      this.Apis = resolve;
      this.dataSource = new MatTableDataSource<Api>(this.Apis);
      this.message = null;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  updateApi(Api: Api, FailJson?: string) {
    // console.log(Api);
    // console.log(FailJson);
    const title = 'Update Api Configure ' + Api.Id;
    const dialog = this.app.dialogue('EditCodeMirror', 'border_color',
      title, 'Json', null, {
        CodeMirror: FailJson ? FailJson : Api.Json,
        width: '70%',
        height: '70%',
        Submit: 'Update'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Json = dialog.componentInstance.codeEditor;
        this.app.prettyJson(Json).then(() => {
          //   this.observer.resendOperationWithNewData(element.CorrelationId, JSON.parse(Payload)).then(result => {
          //     if (result === 'Success') {
          //       dataElements.forEach((item, i) => {
          //         if (item.CorrelationId === element.CorrelationId) {
          //           dataElements.splice(i, 1);
          //         }
          //       });
          //       source.data = dataElements;
          //     }
          //   }).catch(reject => {
          //     element['ResendNew'] = false;
          //     this.app.say('warn', 'Server say: ' + reject, 100, undefined, undefined, 'OK');
          //   });
        }).catch(reject => {
          this.updateApi(Api, Json);
          this.app.say('warn', reject.name + ': ' + reject.message, 30, null, null, 'OK');
        });
      } else {
        // element['ResendNew'] = false;
      }
    });
  }
}
