import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {FormBuilder} from '@angular/forms';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';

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

  Applications: string[];
  Languages: string[];
  Contexts: string[];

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

  getTranslations() {
    this.message = 'Getting Data...';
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

}
