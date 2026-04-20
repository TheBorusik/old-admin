import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AppService} from '../../../../../_services/app/app.service';
import {AdminAreaService, FeeRate} from '../../../../../_services/admin-area/admin-area.service';
import {MatPaginator} from '@angular/material/paginator';
import {FeeGroupRow} from './feeGroup.row';
import {animate, state, style, transition, trigger} from '@angular/animations';

interface CloneFeeDialogComponentData {
}

interface RelatedData {
  ToTerminals: any[],
  FromTerminals: any[]
}

interface Terminal {
  Id: number;
  Gate: string,
  Currency: string
}

@Component({
  selector: 'clone-fee-dialog',
  templateUrl: './clone-fee-dialog.component.html',
  styleUrls: ['./clone-fee-dialog.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class CloneFeeDialogComponent implements OnInit {

  feeGroupColumns: string[] = ['Select', 'Operation', 'FeeType', 'Status', 'Action'];
  feeRateColumns: string[] = ['Select', 'Rate', 'Rounding', 'EndDate', 'Amount', 'CardBin', 'CardBrand', 'CardCountry', 'CardBank', 'CardType', 'CardCategory'];
  expandedFeeGroups: FeeGroupRow[];
  feeGroups: MatTableDataSource<FeeGroupRow>;
  fromTerminals: Terminal[];
  toTerminals: Terminal[];
  relatedData: RelatedData;
  Form: FormGroup;
  paginator: MatPaginator;
  onlyEnabledSettings: boolean;
  showOnlySelected: boolean;
  paginatorPageIndex: number;
  pageSize: number;
  pending: boolean;

  constructor(public dialogRef: MatDialogRef<CloneFeeDialogComponent>,
              public app: AppService,
              private formBuilder: FormBuilder,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: CloneFeeDialogComponentData) {
    this.pending = true;
    this.onlyEnabledSettings = true;
    this.feeGroups = new MatTableDataSource<FeeGroupRow>();
    this.expandedFeeGroups = new Array<FeeGroupRow>();
    this.Form = this.formBuilder.group({
      ToTerminal: [null, Validators.required],
      FromTerminal: [null, Validators.required]
    });
    this.app.getStorage('FeesPageSize').then(result => {
      this.pageSize = result ? Number(result) : 10;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.feeGroups.paginator = this.paginator;
      this.app.setStorage('FeesPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
    }

  }

  ngOnInit(): void {
    this.pending = true;
    this.admin.getFeeGroupsCloneRelatedData({
      OnlyEnabledSettings: this.onlyEnabledSettings,
    }).then((relatedData: RelatedData) => {
      this.relatedData = relatedData;
      this.fromTerminals = relatedData.FromTerminals;
      this.toTerminals = relatedData.ToTerminals;
    }).finally(() => this.pending = false);
  }

  getFeeGroups(terminal: Terminal) {
    this.pending = true;
    this.admin.getFeeGroupsByTerminal(terminal.Id).then((feeGroups: any[]) => {
      this.feeGroups = new MatTableDataSource<FeeGroupRow>(feeGroups.map(x => new FeeGroupRow(x)));
    }).finally(() => this.pending = false);
  }

  getFeeRates = (feeGroup: FeeGroupRow) => {
    return this.showOnlySelected ? feeGroup.FeeRates.filter(x => x.Selected) : feeGroup.FeeRates;
  };

  getFromTerminal(toTerminal: Terminal) {
    if (!toTerminal) {
      return null;
    }
    return this.fromTerminals.filter(x => x.Currency == toTerminal.Currency);
  }

  toTerminalChanged = (_: Terminal) => {
    this.Form.get('FromTerminal').setValue(null);
    this.feeGroups = new MatTableDataSource<FeeGroupRow>();
  };

  fromTerminalChanged = (fromTerminal: Terminal) => {
    this.getFeeGroups(fromTerminal);
  };

  filterOptions = (options, props, filter) => {
    if (!filter) {
      return options;
    }
    return options?.filter(x => props.some(p => x[p].toString().toLowerCase().includes(filter.toLowerCase()))
    );
  };

  allFeeGroupsSelected = () => this.feeGroups.filteredData.every(x => x.Selected);

  allFeeRatesSelected = (feeGroup: FeeGroupRow) => feeGroup.FeeRates.every(x => x.Selected) && feeGroup.FeeRates.length > 0;

  toggleFeeGroups = () => {
    if (this.allFeeGroupsSelected()) {
      this.feeGroups.filteredData.forEach(x => x.toggle(false));
    } else {
      this.feeGroups.filteredData.forEach(x => x.toggle(true));
    }
  };

  toggleFeeRates = (feeGroup: FeeGroupRow) => {
    feeGroup.Selected = true;
    if (this.allFeeRatesSelected(feeGroup)) {
      feeGroup.toggleFees(false);
    } else {
      feeGroup.toggleFees(true);
    }
  };

  expandFeeGroup = (feeGroup: FeeGroupRow | null) => {
    if (this.expandedFeeGroup(feeGroup)) {
      this.expandedFeeGroups = this.expandedFeeGroups.filter(x => x.Id != feeGroup.Id);
    } else {
      this.expandedFeeGroups.push(feeGroup);
    }
  };

  expandedFeeGroup = (feeGroup: FeeGroupRow) => {
    return this.expandedFeeGroups.some(x => x.Id == feeGroup.Id);
  };

  expandAll = () => this.expandedFeeGroups = this.feeGroups.data;

  collapseAll = () => this.expandedFeeGroups = new Array<FeeGroupRow>();

  onSubmit() {
    if (this.Form.valid) {
      const toTerminal = this.Form.get('ToTerminal').value;
      const feeGroups = this.feeGroups.data.filter(x => x.Selected).reduce((result, curr) => {
        result.push({FeeGroupId: curr.Id, FeeRateIds: curr.FeeRates.filter(x => x.Selected).map(x => x.Id)});
        return result;
      }, []);

      this.pending = true;
      this.admin.cloneFeeGroups(toTerminal.Id, feeGroups)
        .then(_ => this.dialogRef.close(true))
        .catch(this.sayError)
        .finally(() => this.pending = false);
    }
  }

  getSelected = () =>
    this.feeGroups.data.filter(x => x.Selected).map(x => ({...x, Fees: x.FeeRates.filter(x => x.Selected)}));

  getSelectedCount = () => {
    let settingCount = 0;
    let feesCount = 0;
    this.getSelected().forEach(s => {
      settingCount += 1;
      feesCount += s.Fees.length;
    });
    return `${settingCount} Fee Groups, ${feesCount} FeeRates`;
  };

  sayError = (error) => this.app.say('warn', 'Error: ' + error, 100, null, null, 'OK');

  setPageSize() {
    this.pageSize = this.paginator.pageSize;
    this.app.setStorage('FeesPageSize', this.paginator.pageSize);
  }

  showSelected = () => {
    this.showOnlySelected = !this.showOnlySelected;
    this.applyDataSourceFilter(this.showOnlySelected ? 'selected' : '', this.feeGroups);
  };

  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<any>) {

    dataSource.filterPredicate = (data: FeeGroupRow, filters: string) => {
      if (filters == 'selected') {
        return data.Selected;
      }

      const matchFilter = [];
      const filterArray = filters.split('+');
      const columns = (<any> Object).values(data);

      filterArray.forEach(filter => {
        const customFilter = [];
        columns.forEach(column => customFilter.push(column ? column.toString().toLowerCase().includes(filter) : null));
        matchFilter.push(customFilter.some(Boolean)); // OR
      });
      return matchFilter.every(Boolean); // AND
    };
    dataSource.filter = filterValue ? filterValue.trim().toLowerCase() : '';
  }


  getRateView = (feeRate: FeeRate) => {
    const {Rate, RateMode, Min, MinMode, Max, MaxMode, Fix, FixMode} = feeRate;

    let result = `${Rate}${RateMode == '%' ? RateMode : ''}; `;

    if (Min) {
      result += `min ${Min}${MinMode == '%' ? MinMode : ''}; `;
    }
    if (Max) {
      result += `max ${Max}${MaxMode == '%' ? MaxMode : ''}; `;
    }
    if (Fix) {
      result += `fix ${Fix}${FixMode == '%' ? FixMode : ''}; `;
    }

    return result;
  };

  getRoundingView = (feeRate: FeeRate) => {
    const {RoundingMode, RoundingDigit} = feeRate;

    return `${RoundingMode}:${RoundingDigit}`;
  };

  getEndDateView = (feeRate: FeeRate) => {
    const endDate = feeRate.Conditions.find(x => x.PropName === 'EndDate');

    // return endDate ? new Date(endDate.Value).toLocaleDateString() : null;
    return endDate ? endDate.Value : null;
  };

  getAmountView = (feeRate: FeeRate) => {
    const {Conditions} = feeRate;

    const leftCondition = Conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('more'));
    const rightCondition = Conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('less'));
    let left = '';
    let right = '';

    if (leftCondition) {
      left = `${leftCondition.Value}${leftCondition.Operator == 'more' ? '<' : '<='}`;
    }

    if (rightCondition) {
      right = `${rightCondition.Operator == 'less' ? '<' : '<='}${rightCondition.Value}`;
    }

    let result = '';

    if (left || right) {
      result += `${left} X ${right}; `;
    }

    return result;
  };

  getConditionView = (feeRate: FeeRate, propName: string) => {
    const {Conditions} = feeRate;
    const condition = Conditions.find(x => x.PropName == propName);

    if (condition?.Value) {
      return `${condition.Operator} \r\n [ ${condition.Value.join(' , ')} ]`;
    }

    return null;
  };

}
