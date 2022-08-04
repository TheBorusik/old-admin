import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {FormBuilder, Validators} from '@angular/forms';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';
import {map, startWith} from 'rxjs/operators';

@Component({
  selector: 'app-translate',
  templateUrl: './translate.component.html',
  styleUrls: ['./translate.component.scss']
})
export class TranslateComponent implements AfterViewInit {
  displayedColumns: string[] = ['Id', 'Application', 'Language', 'Key', 'Context', 'Value', 'DefaultValue', 'Action'];

  dataSource = new MatTableDataSource<Type>();
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  FormGroup = this.formBuilder.group({
    Id: [null],
    Applications: [null],
    Languages: [null],
    Contexts: [null],
    Key: [null],
    Value: [null],
    DefaultValue: [null],
  });

  Applications: string[] = ['CheckoutPage', 'PersonalArea', 'ManagerArea'];
  Languages: string[] = ['English', 'German', 'Russian'];
  Contexts: string[] = ['Common', 'Form', 'Auth', 'Other'];

  constructor(private formBuilder: FormBuilder, public app: AppService, public references: ReferencesService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'translate';
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/translate');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getTranslations();
        this.sort.direction = 'asc';
        this.sort.active = 'Id';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getReferences() {
    // this.references.getOperationType().then(result => {
    //   this.Applications = result.Applications;
    //   this.Languages = result.Languages;
    //   this.Contexts = result.Contexts;
    // });
  }


  getTranslations() {
    // this.message = 'Getting Data...';
    console.log(this.FormGroup.value);
    // this.references.getOperationType().then(resolve => {
    //   this.references.OPERATION_TYPE_DATA = resolve;
    //   this.dataSource = new MatTableDataSource<Type>(this.references.OPERATION_TYPE_DATA);
    //   this.sort.direction = 'asc';
    //   this.sort.active = 'Id';
    //   this.dataSource.sort = this.sort;
    //   this.message = null;
    // }).catch(reject => {
    //   this.message = 'Error';
    //   if (reject) {
    //     this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    //   }
    // });
  }

  addTranslate() {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Create New Translate', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    dialog.componentInstance.FormGroup = this.formBuilder.group({
      Application: [null, Validators.required],
      Language: [null, Validators.required],
      Context: [null, Validators.required],
      Key: [null, Validators.required],
      Value: [null, Validators.required]
    });

    const filteredApplications = dialog.componentInstance.FormGroup.get('Application').valueChanges
      .pipe(
        startWith(''),
        map(value => value ? this._Applications(value) : this.Applications.slice())
      );
    const filteredLanguages = dialog.componentInstance.FormGroup.get('Language').valueChanges
      .pipe(
        startWith(''),
        map(value => value ? this._Languages(value) : this.Languages.slice())
      );
    const filteredContexts = dialog.componentInstance.FormGroup.get('Context').valueChanges
      .pipe(
        startWith(''),
        map(value => value ? this._Contexts(value) : this.Contexts.slice())
      );

    dialog.componentInstance.FormFields = [
      [
        {
          type: 'autocomplete',
          label: 'Application',
          control: 'Application',
          options: filteredApplications
        },
        {
          type: 'autocomplete',
          label: 'Language',
          control: 'Language',
          options: filteredLanguages
        },
        {
          type: 'autocomplete',
          label: 'Context',
          control: 'Context',
          options: filteredContexts
        },
      ],
      [
        {
          type: 'input',
          label: 'Key',
          control: 'Key'
        },
        {
          type: 'input',
          label: 'Value',
          control: 'Value'
        }
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const translate = dialog.componentInstance.FormGroup.value;
        console.log(translate);
        // this.admin.createTransactionsCorrection(transactions.OrderId, description).then(() => {
        //   this.getTransactions();
        //   this.app.say('accent', 'Correct Transactions Success');
        // });
      }
    });
  }

  // {
  //   "COMMON": {
  //     "PaymentSystems": "Verfügbare Zahlungssysteme",
  //     "PayWith": "Zahlen Sie mit",
  //     "NotAvailable": "Methode vorübergehend nicht verfügbar",
  //     "Settings": "Einstellungen",
  //     "Temporarily": "Vorübergehend",
  //     "Accept": "Akzeptieren",
  //     "Reset": "Zurücksetzen",
  //     "Error": "Ooops...",
  //     "Pay": "Zahlen",
  //     "Submit": "Absenden",
  //     "Copy": "Kopieren",
  //     "NextStep": "Nächster Schritt",
  //     "Success": "Erfolg",
  //     "404": "404 - Seite nicht gefunden"
  //   },
  //   "FORMS": {
  //     "PhoneNumber": "Phone Number",
  //     "FirstName": "First Name",
  //     "LastName": "Last Name",
  //     "Birth": "Birth",
  //     "TaxId": "Tax ID",
  //     "CardNumber": "Kartennummer",
  //     "CVC": "CVC/CVV",
  //     "CardHolder": "Name auf der Karte",
  //     "Month": "Monat",
  //     "Year": "Jahr",
  //     "Required": "Erforderlich",
  //     "Incorrect": "Falsch"
  //   },
  //   "LANGUAGES": {
  //     "EN": "Englisch",
  //     "RU": "Russisch",
  //     "GE": "Deutsch",
  //     "TITLE": "Sprache"
  //   }
  // }

  toggleAllSelection(control: MatSelect, select: boolean) {
    control.options.forEach((item: MatOption) => select ? item.deselect() : item.select());
    if (!select) {
      control.close();
    }
  }

  onChipRemove(value: any, control: string) {
    const list = [...this.FormGroup.get(control).value];
    this.removeFirst(list, value);
    this.FormGroup.controls[control].setValue(list);
  }

  private removeFirst = <T>(array: T[], toRemove: T): void => {
    const index = array.indexOf(toRemove);
    if (index !== -1) {
      array.splice(index, 1);
    }
  };

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }


  private _Applications(value): string[] {
    const filterValue = value.toLowerCase();
    return this.Applications.filter(value => value.toLowerCase().includes(filterValue));
  }

  private _Languages(value): string[] {
    const filterValue = value.toLowerCase();
    return this.Languages.filter(value => value.toLowerCase().includes(filterValue));
  }

  private _Contexts(value): string[] {
    const filterValue = value.toLowerCase();
    return this.Contexts.filter(value => value.toLowerCase().includes(filterValue));
  }
}
