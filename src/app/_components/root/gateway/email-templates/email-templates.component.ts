import {AfterViewInit, Component, OnInit} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {
  AdminAreaService,
  Director,
  EmailTemplate,
  PaymentLink
} from '../../../../_services/admin-area/admin-area.service';
import {Validators} from "@angular/forms";
import {COMMA, ENTER} from "@angular/cdk/keycodes";

@Component({
  selector: 'app-email-templates',
  templateUrl: './email-templates.component.html',
  styleUrls: ['./email-templates.component.scss']
})
export class EmailTemplatesComponent implements OnInit, AfterViewInit {
  EmailTemplates: EmailTemplate[] = [];
  displayedColumns: string[] = ['Id', 'Name', 'Subject', 'Body', 'Action'];
  dataSource = new MatTableDataSource<EmailTemplate>(this.EmailTemplates);
  message: string;

  constructor(public app: AppService, private admin: AdminAreaService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'email_templates';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/email_templates');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getEmailTemplates();
        clearInterval(interval);
      }
    }, 100);
  }


  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getEmailTemplates() {
    this.admin.getEmailTemplates().then(templates => {
      this.EmailTemplates = templates;
      this.dataSource = new MatTableDataSource<EmailTemplate>(this.EmailTemplates);
    })
  }

  createEmailTemplate() {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Create Email Template', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [null, Validators.required],
      Subject: [null, Validators.required],
      Body: [null, Validators.required],
      Fields: [[]],
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
      ],
      [
        {
          type: 'textarea',
          label: 'Subject',
          control: 'Subject',
          rows: 2
        }
      ],
      [
        {
          type: 'monaco',
          label: 'Body',
          control: 'Body',
          options: {
            theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
            language: 'html',
            readOnly: false
          }
        }
      ],
      [
        {
          type: 'chipsAutocomplete',
          label: 'Fields',
          control: 'Fields',
          separatorKeysCodes: [ENTER, COMMA],
        }
      ]
    ];
    dialog.afterClosed()
      .subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const emailTemplate = {
            ...dialog.componentInstance.FormGroup.value,
            Data: {FieldNames: dialog.componentInstance.FormGroup.value.Fields},
          };
          delete emailTemplate.Fields;
          this.admin.addEmailTemplate(emailTemplate).then(() => {
            this.getEmailTemplates();
          })
        }
      });
  }

  updateEmailTemplate(element) {
    const dialog = this.app.dialogue('Templates', 'edit_circle',
      'Edit Email Template', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Save'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [element.Name, Validators.required],
      Subject: [element.Subject, Validators.required],
      Body: [element.Body, Validators.required],
      Fields: [element.Data.FieldNames],
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
      ],
      [
        {
          type: 'textarea',
          label: 'Subject',
          control: 'Subject',
          rows: 2
        }
      ],
      [
        {
          type: 'monaco',
          label: 'Body',
          control: 'Body',
          options: {
            theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
            language: 'html',
            readOnly: false
          }
        }
      ],
      [
        {
          type: 'chipsAutocomplete',
          label: 'Fields',
          control: 'Fields',
          separatorKeysCodes: [ENTER, COMMA],
        }
      ]
    ];
    dialog.afterClosed()
      .subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const emailTemplate = {
            ...dialog.componentInstance.FormGroup.value,
            Data: {FieldNames: dialog.componentInstance.FormGroup.value.Fields},
            Id: element.Id
          };
          delete emailTemplate.Fields;
          this.admin.updateEmailTemplate(emailTemplate).then(() => {
            this.getEmailTemplates();
          })
        }
      });
  }

  deleteEmailTemplate(emailTemplate) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to delete a ${emailTemplate.Name} Template?`, null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deleteEmailTemplate(emailTemplate.Id).then(() => {
          this.getEmailTemplates();
        });
      }
    });

  }
}
