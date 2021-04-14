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
  GetUrl: string = 'http://localhost/files/1031f49880b24eea9a834f63203ae9c2';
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
        this.app.log('Warn', 'Send file result: ', this.SendResult);
        sub.unsubscribe();
      },
      error: error => {
        this.SendResult = error.message;
        console.error('There was an error!', error);
      }
    });

    // this.SendResult = JSON.stringify(this.http.post(this.SendUrl, final_data));

    // this.http.post(this.SendUrl, final_data).subscribe(resp => {
    //   this.SendResult = resp;
    //   console.log(resp);
    // });
  }

  getFile() {
    const sub = this.http.get(this.GetUrl).subscribe({
      next: data => {
        this.GetResult = JSON.stringify(data, null, 2);
        this.app.log('Warn', 'Get file result: ', this.GetResult);
        sub.unsubscribe();
      },
      error: error => {
        this.GetResult = error.message;
        console.error('There was an error!', error);
      }
    });
    // this.GetResult = JSON.stringify(this.http.get(this.GetUrl));
    // this.http.get(this.GetUrl).subscribe(resp => {
    //   this.GetResult = resp;
    //   console.log(resp);
    // });
  }

}
