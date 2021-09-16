import {Component, OnInit} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService} from '../../../../_services/admin-area/admin-area.service';

@Component({
  selector: 'app-matching',
  templateUrl: './matching.component.html',
  styleUrls: ['./matching.component.scss']
})
export class MatchingComponent implements OnInit {
  files: any;

  constructor(public app: AppService, public adminArea: AdminAreaService) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'matching';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/finance/matching');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        clearInterval(interval);
      }
    }, 100);
  }

  addFile(event): void {
    if (event.target.files.length > 0) {
      this.files = event.target.files;
    }
  }

  sendFile(): void {
    this.adminArea.registerUploadFile(this.files[0].name)
      .then(fileId => {
        this.adminArea.sendFile(fileId, this.files)
          .then(() => {
            const file = {
              FileId: fileId,
              FileName: this.files[0].name,
              FileType: this.files[0].name.slice(this.files[0].name.indexOf('.') + 1),
              DateTime: new Date().toJSON(),
              Description: null
            };
            this.adminArea.addLoadersFiles('any', 0, new Date().toJSON(), [file])
              .then(result => {
                console.log(result);
              })
              .catch();
          })
          .catch(error => {
            this.app.say('warn', 'Error: ' + error.message,
              100, null, null, 'OK');
          });
      })
      .catch();
  }

}
