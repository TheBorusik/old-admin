import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, CheckoutPage, Merchant} from '../../../../_services/admin-area/admin-area.service';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {MatPaginator} from '@angular/material/paginator';
import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-payment-forms',
  templateUrl: './payment-forms.component.html',
  styleUrls: ['./payment-forms.component.scss']
})
export class PaymentFormsComponent implements AfterViewInit {
  displayedColumns = ['Name', 'Website', 'PaymentMethods', 'Action'];
  dataSource = new MatTableDataSource<CheckoutPage>([]);
  Merchants: Merchant[];

  MerchantFilter: FormGroup = this.formBuilder.group({
    MercId: ['', Validators.required]
  });

  CheckoutData;

  checkoutPaginator: MatPaginator;
  checkoutPageSize: number;

  constructor(public app: AppService, public admin: AdminAreaService, private formBuilder: FormBuilder) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'payment_forms';
    this.app.getStorage('CheckoutPageSize').then(result => {
      this.checkoutPageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('checkoutPaginator', {static: false}) set CheckoutPaginator(paginator: MatPaginator) {
    this.checkoutPaginator = paginator;
    if (this.checkoutPaginator) {
      this.checkoutPageSize = this.checkoutPaginator.pageSize;
      this.app.setStorage('CheckoutPageSize', this.checkoutPaginator.pageSize);
    }
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/payment_forms');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getReferences();
        clearInterval(interval);
      }
    }, 100);
  }

  getReferences() {
    this.admin.getMerchants()
      .then(result => {
        this.Merchants = result;
      });
  }

  getAllCheckoutPage(MercId: number) {
    this.admin.getAllCheckoutPage(MercId).then(result => {
      result.sort((a, b) => {
        if (a.AuthId > b.AuthId) {
          return 1;
        }
        if (a.AuthId < b.AuthId) {
          return -1;
        }
      });
      this.dataSource = new MatTableDataSource<CheckoutPage>(result);
      this.dataSource.paginator = this.checkoutPaginator;
    });
  }

  addCheckoutPage(MercId: number) {
    this.admin.getRelatedDataCheckoutPage(MercId).then(result => {
      this.CheckoutData = result;
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Add Payment Form', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Name: [null, Validators.required],
        Website: [null, Validators.required],
        PaymentMethods: [null, Validators.required],
        Languages: [null, Validators.required],

        Favicon: [null],
        LogoUrl: [null],
        FontUrl: [null],
        BannerUrl: [null],

        FontColor: ['#202020', Validators.required],
        BackgroundColor: ['#FFFFFF', Validators.required],
        BannerColor: ['#E1E1E17F', Validators.required],
        ButtonColor: ['#000000', Validators.required],
        ButtonFontColor: ['#FFFFFF', Validators.required]
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'select',
            label: 'Website',
            control: 'Website',
            options: this.CheckoutData.Websites,
            fullValue: true,
            prop: 'Id',
            propName: 'Name'
          },
        ],
        [
          {
            type: 'select',
            label: 'Payment Methods',
            control: 'PaymentMethods',
            options: this.CheckoutData.PaymentMethods,
            multiple: true,
            prop: 'Id',
            propName: 'Name'
          }
        ],
        [
          {
            type: 'select',
            label: 'Languages',
            control: 'Languages',
            options: this.CheckoutData.Languages,
            fullValue: true,
            multiple: true,
            prop: 'Name'
          }
        ],
        [
          {
            type: 'input',
            label: 'Font Color',
            control: 'FontColor'
          },
          {
            type: 'input',
            label: 'Background Color',
            control: 'BackgroundColor'
          },
          {
            type: 'input',
            label: 'Banner Color',
            control: 'BannerColor'
          },
          {
            type: 'input',
            label: 'Button Color',
            control: 'ButtonColor'
          },
          {
            type: 'input',
            label: 'Button Font Color',
            control: 'ButtonFontColor'
          },
        ]
      ];
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const NewCheckoutPage = {
              ...dialog.componentInstance.FormGroup.value
            };
            NewCheckoutPage.AuthId = NewCheckoutPage.Website.Id;
            NewCheckoutPage.Website = NewCheckoutPage.Website.Name;
            this.admin.addCheckoutPage(MercId, NewCheckoutPage).then(() => {
              this.getAllCheckoutPage(MercId);
            });
          }
        });
    });
  }

  editCheckoutPage(MercId: number, CheckoutPage: CheckoutPage) {
    this.admin.getRelatedDataCheckoutPage(MercId).then(result => {
      this.CheckoutData = result;
      const dialog = this.app.dialogue('Templates', 'edit_note',
        'Edit Payment Form', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Save'
        });
      const website = this.CheckoutData.Websites.find(website => website.Id === CheckoutPage.AuthId);
      const paymentMethods = CheckoutPage.PaymentMethods.map(method => {
        return method.Id;
      });
      const languages = this.CheckoutData.Languages.filter(lang =>
        CheckoutPage.Languages.some(lan => lan.Alpha2 === lang.Alpha2)
      );
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Id: [CheckoutPage.Id, Validators.required],
        Name: [CheckoutPage.Name, Validators.required],
        Website: [website, Validators.required],
        PaymentMethods: [paymentMethods, Validators.required],
        Languages: [languages, Validators.required],

        Favicon: [CheckoutPage.Favicon],
        LogoUrl: [CheckoutPage.LogoUrl],
        FontUrl: [CheckoutPage.FontUrl],
        BannerUrl: [CheckoutPage.BannerUrl],

        FontColor: [CheckoutPage.FontColor, Validators.required],
        BackgroundColor: [CheckoutPage.BackgroundColor, Validators.required],
        BannerColor: [CheckoutPage.BannerColor, Validators.required],
        ButtonColor: [CheckoutPage.ButtonColor, Validators.required],
        ButtonFontColor: [CheckoutPage.ButtonFontColor, Validators.required]
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'select',
            label: 'Website',
            control: 'Website',
            options: this.CheckoutData.Websites,
            fullValue: true,
            prop: 'Id',
            propName: 'Name'
          },
        ],
        [
          {
            type: 'select',
            label: 'Payment Methods',
            control: 'PaymentMethods',
            options: this.CheckoutData.PaymentMethods,
            multiple: true,
            prop: 'Id',
            propName: 'Name'
          }
        ],
        [
          {
            type: 'select',
            label: 'Languages',
            control: 'Languages',
            options: this.CheckoutData.Languages,
            fullValue: true,
            multiple: true,
            prop: 'Name'
          }
        ],
        [
          {
            type: 'fileControl',
            label: 'Favicon',
            control: 'Favicon',
            accept: 'image/*'
          },
          {
            type: 'fileControl',
            label: 'Logo',
            control: 'LogoUrl',
            accept: 'image/*'
          },
          {
            type: 'fileControl',
            label: 'Font',
            control: 'FontUrl',
          },
          {
            type: 'fileControl',
            label: 'Banner',
            control: 'BannerUrl',
            accept: 'image/*'
          },
        ],
        [
          {
            type: 'input',
            label: 'Font Color',
            control: 'FontColor'
          },
          {
            type: 'input',
            label: 'Background Color',
            control: 'BackgroundColor'
          },
          {
            type: 'input',
            label: 'Banner Color',
            control: 'BannerColor'
          },
          {
            type: 'input',
            label: 'Button Color',
            control: 'ButtonColor'
          },
          {
            type: 'input',
            label: 'Button Font Color',
            control: 'ButtonFontColor'
          },
        ]
      ];
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const UpdateCheckoutPage = {
              ...dialog.componentInstance.FormGroup.value
            };
            UpdateCheckoutPage.AuthId = UpdateCheckoutPage.Website.Id;
            UpdateCheckoutPage.Website = UpdateCheckoutPage.Website.Name;
            this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
          }
        });
    });
  }

  editCheckoutPageInputs(MercId: number, CheckoutPage: CheckoutPage) {
    this.admin.getRelatedDataCheckoutPage(MercId).then(result => {
      this.CheckoutData = result;
      const dialog = this.app.dialogue('Templates', 'design_services',
        'Edit Custom Inputs', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Save'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({});
      dialog.componentInstance.FormFields = [];
      this.CheckoutData.CustomInputs.forEach(Field => {
        const Input = CheckoutPage.CustomInputs?.find(Input => Input.Name === Field.Name);
        const value = Input ? Input.Required ? 'Is Required' : 'Is Optional' : 'Not Used';
        dialog.componentInstance.FormGroup.registerControl(Field.Name, new FormControl(value, Validators.required));
        dialog.componentInstance.FormFields.push([{
          type: 'select',
          label: Field.Name,
          control: Field.Name,
          options: ['Not Used', 'Is Required', 'Is Optional']
        }]);
      });
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const paymentMethods = CheckoutPage.PaymentMethods.map(method => {
              return method.Id;
            });
            const UpdateCheckoutPage = {
              ...CheckoutPage,
              PaymentMethods: paymentMethods
            };
            const customInputs = dialog.componentInstance.FormGroup.value;
            UpdateCheckoutPage.CustomInputs = [];
            this.CheckoutData.CustomInputs.find(item => {
              if (customInputs[item.Name] !== 'Not Used') {
                const input = {
                  ...item,
                  Required: customInputs[item.Name] === 'Is Required'
                };
                UpdateCheckoutPage.CustomInputs.push(input);
              }
            });
            this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
          }
        });
    });
  }

  copyCheckoutPage(MercId: number, CheckoutPage: CheckoutPage) {
    this.admin.getRelatedDataCheckoutPage(MercId).then(result => {
      this.CheckoutData = result;
      const dialog = this.app.dialogue('Templates', 'copy_all',
        'Copy Payment Form', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Copy'
        });
      const website = this.CheckoutData.Websites.find(website => website.Id === CheckoutPage.AuthId);
      const paymentMethods = CheckoutPage.PaymentMethods.map(method => {
        return method.Id;
      });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Id: [CheckoutPage.Id, Validators.required],
        Name: [CheckoutPage.Name, Validators.required],
        Website: [website, Validators.required],
        PaymentMethods: [paymentMethods, Validators.required],
        Languages: [CheckoutPage.Languages, Validators.required],

        Favicon: [CheckoutPage.Favicon],
        LogoUrl: [CheckoutPage.LogoUrl],
        FontUrl: [CheckoutPage.FontUrl],
        BannerUrl: [CheckoutPage.BannerUrl],

        FontColor: [CheckoutPage.FontColor, Validators.required],
        BackgroundColor: [CheckoutPage.BackgroundColor, Validators.required],
        BannerColor: [CheckoutPage.BannerColor, Validators.required],
        ButtonColor: [CheckoutPage.ButtonColor, Validators.required],
        ButtonFontColor: [CheckoutPage.ButtonFontColor, Validators.required],
        Active: [CheckoutPage.Active, Validators.required]
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'select',
            label: 'Website',
            control: 'Website',
            options: this.CheckoutData.Websites,
            fullValue: true,
            prop: 'Id',
            propName: 'Name'
          },
        ],
        [
          {
            type: 'boolean',
            label: 'Activate',
            control: 'Active',
          }
        ]
      ];
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const CopyCheckoutPage = {
              ...dialog.componentInstance.FormGroup.value
            };
            CopyCheckoutPage.AuthId = CopyCheckoutPage.Website.Id;
            CopyCheckoutPage.Website = CopyCheckoutPage.Website.Name;
            this.admin.addCheckoutPage(MercId, CopyCheckoutPage).then(ChPage => {
              this.admin.getAllCheckoutPage(MercId).then(result => {
                result.sort((a, b) => {
                  if (a.AuthId > b.AuthId) {
                    return 1;
                  }
                  if (a.AuthId < b.AuthId) {
                    return -1;
                  }
                });
                this.dataSource = new MatTableDataSource<CheckoutPage>(result);
                this.dataSource.paginator = this.checkoutPaginator;
                if (CopyCheckoutPage.Active) {
                  this.setActivityCheckoutPage(MercId, ChPage);
                }
              });
            });
          }
        });
    });
  }

  updateCheckoutPage(MercId: number, UpdateCheckoutPage: CheckoutPage, CheckoutPage?: CheckoutPage) {
    this.admin.updateCheckoutPage(MercId, UpdateCheckoutPage).then(result => {
      result.PaymentMethods = result.PaymentMethods.map(item => {
        return this.CheckoutData.PaymentMethods.find(method => method.Id === item);
      });
      Object.assign(CheckoutPage, result);
    });
  }

  setActivityCheckoutPage(MercId: number, CheckoutPage: CheckoutPage) {
    this.admin.setActiveCheckoutPage(MercId, CheckoutPage).then(result => {
      this.dataSource.data.forEach(CheckoutPage => {
        result.forEach(item => {
          if (item.Id === CheckoutPage.Id) {
            CheckoutPage.Active = item.Active;
          }
        });
      });
    });
  }

  deleteCheckoutPage(MercId: number, CheckoutPage: CheckoutPage) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to delete a Payment Form "${CheckoutPage.Id} - ${CheckoutPage.Name}" ?`, null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deleteCheckoutPage(MercId, CheckoutPage).then(() => {
          this.getAllCheckoutPage(MercId);
        });
      }
    });
  }

  applyFilter(event?: Event) {
    const filterValue = event ? (event.target as HTMLInputElement).value.toLowerCase() : '';
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}
