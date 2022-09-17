import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {AppService} from "../../../../_services/app/app.service";
import {AdminAreaService, AuthMethod, Transaction} from "../../../../_services/admin-area/admin-area.service";
import {MatSelect} from "@angular/material/select";
import {MatOption} from "@angular/material/core";
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";

@Component({
  selector: 'app-turnovers',
  templateUrl: './turnovers.component.html',
  styleUrls: ['./turnovers.component.scss']
})
export class TurnoversComponent implements OnInit, AfterViewInit {
  paginator: MatPaginator;
  paginatorPageIndex: number;
  pageSize: number;

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.TurnOversSource.paginator = this.paginator;
      this.app.setStorage('TurnOversPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
    }
  }


  GroupingForm: FormGroup;
  DateRange: FormGroup;
  FilterForm: FormGroup;
  TurnOversSource = new MatTableDataSource<any>();

  TurnOverColumns = ['CreatedDate', 'Merchant', 'Website', 'Provider', 'Terminal', 'Operation', 'Currency', 'Status', 'Amount', 'TotalFee', 'PayerFee', 'AcquirerFee', 'AgentFee', 'GateFee', 'DeclineFee', 'MerchantFee', 'ProcessingFee', 'ChargebackFee', 'RollingReserveFee'];


  RelatedData: {
    Merchants: [];
    Websites: [];
    Providers: [];
    Terminals: [];
    Operations: [];
    Currencies: [];
    Statuses: [];
  };

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'turnovers';

    this.FilterForm = this.formBuilder.group({
      Merchants: [],
      Websites: [],
      Providers: [],
      Terminals: [],
      Operations: [],
      Currencies: [],
      Statuses: []
    });
    this.DateRange = this.formBuilder.group({
      start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
      end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
    });

    this.GroupingForm = this.formBuilder.group({
      DateType: [null],
      GroupBy: [[]],
    });

    this.app.getStorage('TurnOversPageSize').then(result => {
      this.pageSize = result ? Number(result) : 10;
    });
  }

  startFilter = (d: Date | null): boolean => {
    const day = (d || new Date());
    const end = this.DateRange.get('end').value;
    return day < end;
  };

  endFilter = (d: Date | null): boolean => {
    const day = (d || new Date());
    const now = new Date();
    const start = this.DateRange.get('start').value;
    return day > start && day <= now;
  };


  setPageSize() {
    this.pageSize = this.paginator.pageSize;
    this.app.setStorage('TurnOversPageSize', this.paginator.pageSize);
  }


  ngOnInit(): void {
    this.admin.turnOversGroupByRelatedData().then((relatedData: any) => {
      this.RelatedData = relatedData;
    })
  }

  getTurnOversGroupBy() {

    if (this.DateRange.valid) {
      const data = {};
      this.GroupingForm.get('GroupBy').value.reduce((result, curr) => {
        result[curr] = true;
        return result;
      }, data)

      const start = this.DateRange.get('start').value;
      const end = this.DateRange.get('end').value;
      const timeZone = -start.getTimezoneOffset() / 60;
      const dateFrom = new Date(start.getFullYear(), start.getMonth(), start.getDate(), timeZone).toJSON();
      const dateTo = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1, 3, 0, 0, timeZone).toJSON();

      data['DateType'] = this.GroupingForm.get('DateType').value
      data['MercIds'] = this.FilterForm.get('Merchants').value?.map(x => x['Id']);
      data['AuthIds'] = this.FilterForm.get('Websites').value?.map(x => x['AuthId']);
      data['Gates'] = this.FilterForm.get('Providers').value?.map(x => x['Name']);
      data['TerminalAccessIds'] = this.FilterForm.get('Terminals').value?.map(x => x['Id']);
      data['Operations'] = this.FilterForm.get('Operations').value?.map(x => x['Name']);
      data['Currencies'] = this.FilterForm.get('Currencies').value?.map(x => x['Code']);
      data['States'] = this.FilterForm.get('Statuses').value;
      data['DateFrom'] = dateFrom;
      data['DateTo'] = dateTo;

      this.admin.getTurnOversGroupBy(data).then((result: any) => {
        this.TurnOversSource.data = result.Models;
      })
    }
  }

  ngAfterViewInit(): void {
    this.app.navigate('home/finance/turnovers');
  }

  onChipRemove(value: any, control: string, formGroup: FormGroup) {
    const list = [...formGroup.get(control).value];
    formGroup.controls[control].setValue(list.filter(x => x != value));
  }

  display(value: any, names: string[]) {
    return names == null ? value : names.map(x => value[x]).join(" : ");
  }

  toggleAllSelection(control: MatSelect, select: boolean) {
    control.options.forEach((item: MatOption) => select ? item.deselect() : item.select());
    if (!select) {
      control.close();
    }
  }

  dateTypeClick(event: any) {
    const dateType = event.target.innerText.toLowerCase();
    if (this.GroupingForm.get('DateType').value === dateType) {
      this.GroupingForm.get('DateType').setValue(null);
    } else {
      this.GroupingForm.get('DateType').setValue(dateType);
    }
  }

  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<any>) {
    dataSource.filterPredicate = (data: AuthMethod, filters: string) => {
      const matchFilter = [];
      const filterArray = filters.split('+');
      const columns = (<any>Object).values(data);

      filterArray.forEach(filter => {
        const customFilter = [];
        columns.forEach(column => customFilter.push(column ? column.toString().toLowerCase().includes(filter) : null));
        matchFilter.push(customFilter.some(Boolean)); // OR
      });

      return matchFilter.every(Boolean); // AND
    };

    dataSource.filter = filterValue ? filterValue.trim().toLowerCase() : '';
  }

  exportRegistry() {
    const registry = [];
    this.TurnOversSource.filteredData.forEach(x => {
      const turnover = {
        CreatedDate: x['CreatedDate'],
        Merchant: x['Merchant'],
        Website: x['Website'],
        Provider: x['Provider'],
        Terminal: x['Terminal'],
        Operation: x['Operation'],
        Currency: x['Currency'],
        Status: x['Status'],
        Amount: x['Amount'],
        TotalFee: x['TotalFee'],
        PayerFee: x['PayerFee'],
        AcquirerFee: x['AcquirerFee'],
        AgentFee: x['AgentFee'],
        GateFee: x['GateFee'],
        DeclineFee: x['DeclineFee'],
        MerchantFee: x['MerchantFee'],
        ProcessingFee: x['ProcessingFee'],
        ChargebackFee: x['ChargebackFee'],
        RollingReserveFe: x['RollingReserveFe'],
      }

      registry.push(turnover);
    });
    this.app.exportAsExcelFile(registry, 'TurnOvers');
  }

}
