import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {AppService} from "../../../../_services/app/app.service";
import {AdminAreaService, AuthMethod} from "../../../../_services/admin-area/admin-area.service";
import {MatSelect} from "@angular/material/select";
import {MatOption} from "@angular/material/core";
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";

export interface PrefilledData {
  Id: number,
  Name: string
  Data: {
    Grouping: {
      [s: string]: string
    },
    DateType: 'day' | 'month' | 'year',
    MercIds: [],
    AuthIds: [],
    Gates: [],
    TerminalAccessIds: [],
    Operations: [],
    PaymentMethods: [],
    Currencies: [],
    States: [],
  }
}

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

  TurnOverColumns = ['CreatedDate', 'Merchant', 'Website', 'Provider', 'Terminal', 'Operation', 'PaymentMethod', 'Currency', 'Status', 'Count', 'Amount', 'TotalFee', 'PayerFee', 'AcquirerFee', 'AgentFee', 'ToolzoFee', 'GateFee', 'DeclineFee', 'MerchantFee', 'ProcessingFee', 'ChargebackFee', 'RollingReserveFee'];
  SummaryColumns = ['Count', 'Amount', 'TotalFee', 'PayerFee', 'AcquirerFee', 'AgentFee', 'GateFee', 'DeclineFee', 'MerchantFee', 'ProcessingFee', 'ChargebackFee', 'RollingReserveFee'];
  SummaryHeaderColumns = ['Summary', 'SummaryCount', 'SummaryAmount', 'SummaryTotalFee', 'SummaryPayerFee', 'SummaryAcquirerFee', 'SummaryAgentFee', 'SummaryToolzoFee', 'SummaryGateFee', 'SummaryDeclineFee', 'SummaryMerchantFee', 'SummaryProcessingFee', 'SummaryChargebackFee', 'SummaryRollingReserveFee'];
  RelatedData: any;
  SummaryRow: any;

  PrefilledDatas: PrefilledData[];
  SelectedPrefilledData: PrefilledData;

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'turnovers';

    this.PrefilledDatas = [];
    this.SelectedPrefilledData = null;

    this.RelatedData = {
      Merchants: [],
      Websites: [],
      Providers: [],
      Terminals: [],
      Operations: [],
      PaymentMethods: [],
      Currencies: [],
      Statuses: [],
      TimeZones: [],

    };

    this.initData();

    this.app.getStorage('TurnOversPageSize').then(result => {
      this.pageSize = result ? Number(result) : 10;
    });
  }

  initData() {
    this.SelectedPrefilledData = null;

    this.FilterForm = this.formBuilder.group({
      Merchants: [],
      Websites: [],
      Providers: [],
      Terminals: [],
      Operations: [],
      PaymentMethods: [],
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
      TimeZone: ['UTC', Validators.required]
    });
  }


  startFilter = (d: Date | null): boolean => {
    const day = (d || new Date());
    const end = this.DateRange.get('end').value;
    return day <= end;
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


  ngAfterViewInit(): void {
    this.app.navigate('home/finance/turnovers');
  }


  ngOnInit(): void {
    this.app.navigate('home/finance/turnovers');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.admin.turnOversGroupByRelatedData().then((result: any) => {
          this.RelatedData = result.RelatedData;
          this.PrefilledDatas = result.PrefilledDatas;
        });
        clearInterval(interval);
      }
    }, 100);
  }


  onSelectPrefilledData(model: PrefilledData) {
    this.GroupingForm.get('GroupBy').setValue(Object.keys(model.Data.Grouping));
    this.GroupingForm.get('DateType').setValue(model.Data.DateType);
    this.FilterForm.get('Merchants').setValue(this.RelatedData.Merchants.filter(x => model.Data.MercIds?.some(value => value == x['Id'])));
    this.FilterForm.get('Websites').setValue(this.RelatedData.Websites.filter(x => model.Data.AuthIds?.some(value => value == x['AuthId'])));
    this.FilterForm.get('Providers').setValue(this.RelatedData.Providers.filter(x => model.Data.Gates?.some(value => value == x['Name'])));
    this.FilterForm.get('Terminals').setValue(this.RelatedData.Terminals.filter(x => model.Data.TerminalAccessIds?.some(value => value == x['Id'])));
    this.FilterForm.get('Operations').setValue(this.RelatedData.Operations.filter(x => model.Data.Operations?.some(value => value == x['Name'])));
    this.FilterForm.get('PaymentMethods').setValue(this.RelatedData.PaymentMethods.filter(x => model.Data.PaymentMethods?.some(value => value == x['Name'])));
    this.FilterForm.get('Currencies').setValue(this.RelatedData.Currencies.filter(x => model.Data.Currencies?.some(value => value == x['Code'])));
    this.FilterForm.get('Statuses').setValue(this.RelatedData.Statuses.filter(x => model.Data.States?.some(value => value == x)));
  }

  filterData(filter: string) {
    return this.PrefilledDatas.filter(x => x.Name.toLowerCase().includes(filter.toLowerCase()));
  }
  addPrefilledData() {
    const dialog = this.app.dialogue('Templates', 'not_started',
      'Please write name of prefilled data', null, null, {
        width: '30%',
        Theme: 'accent',
        Submit: 'Add'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [null]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'string',
          label: 'Name',
          control: 'Name'
        },
      ]
    ];

    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const name = dialog.componentInstance.FormGroup.value.Name;
        const data = this.getGroupByData();
        this.admin.addPrefilledData(name, 'AdminArea', 'Turnovers', data)
          .then((result: any) => {
            this.PrefilledDatas.push(result);
            this.SelectedPrefilledData = result;
          })
          .catch(e => console.log(e));

      }
    });
  }

  updatePrefilledData() {
    if (this.SelectedPrefilledData) {
      const data = this.getGroupByData();
      this.admin.updatePrefilledData(this.SelectedPrefilledData.Id, data)
        .then((result: any) => {
          this.PrefilledDatas = this.PrefilledDatas.filter(x => x.Id != result.Id);
          this.PrefilledDatas.push(result);
          this.SelectedPrefilledData = result;
        })
        .catch(e => console.log(e));
    }
  }

  deletePrefilledData() {
    if (this.SelectedPrefilledData) {
      this.admin.deletePrefilledData(this.SelectedPrefilledData.Id)
        .then((result: any) => {
          this.PrefilledDatas = this.PrefilledDatas.filter(x => x.Id != result.Id);
          this.SelectedPrefilledData = null;
        })
        .catch(e => console.log(e));
    }
  }


  getTurnOversGroupBy() {

    if (this.DateRange.valid && this.GroupingForm.valid) {
      const data = this.getGroupByData();

      const start = this.DateRange.get('start').value;
      const end = this.DateRange.get('end').value;
      const timeZone = -start.getTimezoneOffset() / 60;
      const dateFrom = new Date(start.getFullYear(), start.getMonth(), start.getDate(), timeZone).toJSON();
      const dateTo = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1, 3, 0, 0, timeZone).toJSON();

      data['TimeZone'] = this.GroupingForm.get('TimeZone').value;
      data['DateFrom'] = dateFrom;
      data['DateTo'] = dateTo;

      this.admin.getTurnOversGroupBy(data).then((result: any) => {
        this.SummaryRow = result.Summary;
        this.TurnOversSource.data = result.Models;
      })
    }
  }

  resetData() {
    this.initData();
  }


  getGroupByData() {
    const data = {
      Grouping: {}
    };
    this.GroupingForm.get('GroupBy').value.reduce((result, curr) => {
      result.Grouping[curr] = true;
      return result;
    }, data)

    data['DateType'] = this.GroupingForm.get('DateType').value
    data['MercIds'] = this.FilterForm.get('Merchants').value?.map(x => x['Id']);
    data['AuthIds'] = this.FilterForm.get('Websites').value?.map(x => x['AuthId']);
    data['Gates'] = this.FilterForm.get('Providers').value?.map(x => x['Name']);
    data['TerminalAccessIds'] = this.FilterForm.get('Terminals').value?.map(x => x['Id']);
    data['Operations'] = this.FilterForm.get('Operations').value?.map(x => x['Name']);
    data['PaymentMethods'] = this.FilterForm.get('PaymentMethods').value?.map(x => x['Name']);
    data['Currencies'] = this.FilterForm.get('Currencies').value?.map(x => x['Code']);
    data['States'] = this.FilterForm.get('Statuses').value;


    return data;
  }


  onChipRemove(value: any, control: string, formGroup: FormGroup) {
    const list = [...formGroup.get(control).value];
    formGroup.controls[control].setValue(list.filter(x => x != value));
  }

  display(value: any, names: string[]) {
    return names == null ? value : names.map(x => value[x]).join(" : ");
  }

  filterSelected(value, selected, models) {
    return value ? selected : models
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

      const merchant = this.RelatedData.Merchants.find(m => m['Id'] === x['Merchant']) ?? {};
      const website = this.RelatedData.Websites.find(w => w['AuthId'] === x['Website']) ?? {};
      const terminal = this.RelatedData.Terminals.find(t => t['Id'] === x['Terminal']) ?? {};

      const turnover = {
        CreatedDate: x['CreatedDate'],
        MerchantId: merchant['Id'],
        MerchantName: merchant['Name'],
        WebsiteId: website['AuthId'],
        WebsiteName: website['Name'],
        Provider: x['Provider'],
        TerminalAccessId: terminal['Id'],
        TerminalId: terminal['TerminalId'],
        TerminalName: terminal['Name'],
        Operation: x['Operation'],
        Currency: x['Currency'],
        Status: x['Status'],
        Amount: x['Amount'],
        TotalFee: x['TotalFee'],
        PayerFee: x['PayerFee'],
        AcquirerFee: x['AcquirerFee'],
        AgentFee: x['AgentFee'],
        ToolzoFee: x['ToolzoFee'],
        GateFee: x['GateFee'],
        DeclineFee: x['DeclineFee'],
        MerchantFee: x['MerchantFee'],
        ProcessingFee: x['ProcessingFee'],
        ChargebackFee: x['ChargebackFee'],
        RollingReserveFee: x['RollingReserveFee'],
      }

      registry.push(turnover);
    });
    this.app.exportAsExcelFile(registry, 'TurnOvers');
  }

  getFullName(collection, value, selectName, id, name) {
    const model = this.RelatedData[collection].find(x => x[selectName] == value);
    if (!model) return '-';
    return `${model[id]}:${model[name] ?? '-'}`;
  }

  formatAmount(value?: number) {
    return value ? value.toLocaleString('ru-Ru', {maximumFractionDigits: 12}) : '-'
  }

  formatDate(row: any) {
    if (!row['CreatedDate']) return '-'

    switch (this.GroupingForm.get('DateType').value) {
      case 'day':
        return new Date(row['CreatedDate']).toLocaleDateString('ru-RU')
      case 'month':
        return new Date(row['CreatedDate']).toLocaleDateString('ru-RU', {month: 'long', year: 'numeric'})
      case 'year':
        return new Date(row['CreatedDate']).toLocaleDateString('ru-RU', {year: 'numeric'})
      default:
        return new Date(row['CreatedDate']).toLocaleDateString('ru-RU');
    }
  }
}
