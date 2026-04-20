import {Component, OnInit} from '@angular/core';
import {AppService} from '../../../_services/app/app.service';
import {HttpClient} from '@angular/common/http';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.scss']
})
export class WelcomeComponent implements OnInit {

  files: any;
  SendUrl: string = 'http://localhost/files/2b24be749d0e41c38b76494f273296e8';
  GetUrl: string = '/files/e132288c7ca6400f841e792cf3e1b278';
  SendResult: any;
  GetResult: any;

  constructor(public app: AppService, public http: HttpClient) {
  }

  ngOnInit(): void {
  }

  addFile(event) {
    let target = event.target || event.srcElement;
    this.files = target.files;
  }

  submitSendFile() {
    let final_data;
    if (this.files) {
      let files: FileList = this.files;
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('file', files[i]);
      }
      final_data = formData;
    }

    const sub = this.http.post(this.SendUrl, final_data).subscribe({
      next: data => {
        this.SendResult = JSON.stringify(data, null, 2);
        this.app.log('warn', 'Send file result: ', this.SendResult);
        sub.unsubscribe();
      },
      error: error => {
        this.SendResult = error.message;
        console.error('There was an error!', error);
      }
    });
  }

  getFile() {
    const link = document.createElement('a');
    link.href = this.GetUrl;
    link.target = '_blank';
    link.click();
    // const sub = this.http.get(this.GetUrl).subscribe({
    //   next: data => {
    //     // this.GetResult = JSON.stringify(data, null, 2);
    //     this.app.log('warn', 'Get file result: ', data);
    //     sub.unsubscribe();
    //   },
    //   error: error => {
    //     this.GetResult = error.message;
    //     console.error('There was an error!', error);
    //   }
    // });
  }

}
