import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, BinInfo} from '../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../_services/app/app.service';
import {MatPaginator} from "@angular/material/paginator";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";

@Component({
  selector: 'app-bin-list',
  templateUrl: './bin-list.component.html',
  styleUrls: ['./bin-list.component.scss'],
})
export class BinListComponent implements AfterViewInit {

  BinList: BinInfo[] = [];
  dataSourceColumns: string[] = ['Bin', 'Brand', 'BankName', 'CountryIso', 'CountryIso2', 'CountryIso3', 'Country', 'BinType', 'BinLevel', 'Action'];
  dataSource = new MatTableDataSource<BinInfo>(this.BinList);

  pageSize: number;
  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  BinListFilter: FormGroup;
  message;

  Countries = [];
  Countries2Iso = [];
  Countries3Iso = [];

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.paginator.page.subscribe(() => {
        this.pageSize = this.paginator.pageSize;
        this.app.setStorage('BinListPageSize', this.paginator.pageSize);
        if (this.paginator.pageIndex > 0) {
          this.paginatorPageIndex = this.paginator.pageIndex;
        }
        this.dataSource.paginator = this.paginator;
      });
    }
  }


  constructor(public app: AppService, private formBuilder: FormBuilder, private admin: AdminAreaService) {
    this.app.getStorage('BinListPageSize').then(result => {
      this.pageSize = result ? Number(result) : 100;
    });
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'bin_list';
  }

  ngOnInit() {
    this.BinListFilter = this.formBuilder.group({
      Bin: [null],
      Countries: [null],
      Countries2Iso: [null],
      Countries3Iso: [null],
    });
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/bin_list');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.admin.getBinListRelatedData().then(res => {
          this.Countries = res.Countries;
          this.Countries2Iso = res.Countries2Iso;
          this.Countries3Iso = res.Countries3Iso;
          this.getBinList();
        })
        clearInterval(interval);
      }
    }, 100);
  }

  getBinList(more = false) {
    this.message = 'Getting Data...';
    const filter = {
      ...this.BinListFilter.value,
      Bin: this.BinListFilter.value.Bin !== null ? this.BinListFilter.value.Bin : undefined
    };
    const count = this.paginator.pageSize + 1;
    let afterBin = undefined;
    if (more && this.BinList.length > 0) {
      afterBin = this.BinList[this.BinList.length - 1].Bin;
    }
    this.admin.getBinList(filter, count, afterBin).then(res => {
      if (more && res.length <= 0) {
        this.app.say('accent', 'No more entries');
      } else {
        if (more) {
          this.BinList = this.BinList.concat(res);
        } else {
          this.paginator.firstPage();
          this.BinList = res;
        }
      }
      this.dataSource = new MatTableDataSource<BinInfo>(this.BinList);
      this.dataSource.paginator = this.paginator;
      this.message = null;
    })
  }

  editBin(bin: BinInfo) {
    this.admin.getAddOrUpdateBinListRelatedData().then(res => {
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Edit Bin', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Edit'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Bin: [{value: bin.Bin, disabled: true}, Validators.required],
        Brand: [bin.Brand, Validators.required],
        BankName: [bin.BankName, Validators.required],
        CountryIso: [bin.CountryIso, Validators.required],
        Country2Iso: [bin.Country2Iso, Validators.required],
        Country3Iso: [bin.Country3Iso, Validators.required],
        Country: [bin.Country, Validators.required],
        BinType: [bin.BinType, Validators.required],
        BinLevel: [bin.BinLevel, Validators.required],
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'number',
            label: 'Bin',
            control: 'Bin'
          },
          {
            type: 'select',
            label: 'Brand',
            control: 'Brand',
            options: res.Brands
          },
        ],
        [
          {
            type: 'input',
            label: 'Bank Name',
            control: 'BankName'
          },
          {
            type: 'selectWithManuallyAddableOptions',
            label: 'Country',
            control: 'Country',
            options: res.Countries
          }
        ],
        [
          {
            type: 'selectWithManuallyAddableOptions',
            label: 'Country Iso',
            control: 'CountryIso',
            options: res.CountriesIso
          },
          {
            type: 'selectWithManuallyAddableOptions',
            label: 'Country2 Iso',
            control: 'Country2Iso',
            options: res.Countries2Iso
          }
        ],
        [
          {
            type: 'selectWithManuallyAddableOptions',
            label: 'Country3 Iso',
            control: 'Country3Iso',
            options: res.Countries3Iso
          },
          {
            type: 'input',
            label: 'Bin Type',
            control: 'BinType'
          },
        ],
        [
          {
            type: 'input',
            label: 'Bin Level',
            control: 'BinLevel'
          },
        ]
      ];
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const editedBin = {
              ...dialog.componentInstance.FormGroup.getRawValue(),
            };
            this.message = 'Editing Bin...';
            this.admin.updateBin(editedBin).then(res => {
              this.BinList.splice(this.BinList.findIndex(bin => bin.Bin === res.Bin), 1, res);
              this.dataSource = new MatTableDataSource<BinInfo>(this.BinList);
              this.dataSource.paginator = this.paginator;
              this.message = null;
            });
          }
        });
    });
  }

  addBin() {
    this.admin.getAddOrUpdateBinListRelatedData().then(res => {
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Create Bin', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Bin: [null, Validators.required],
        Brand: [null, Validators.required],
        BankName: [null, Validators.required],
        CountryIso: [null, Validators.required],
        Country2Iso: [null, Validators.required],
        Country3Iso: [null, Validators.required],
        Country: [null, Validators.required],
        BinType: [null, Validators.required],
        BinLevel: [null, Validators.required],
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'number',
            label: 'Bin',
            control: 'Bin'
          },
          {
            type: 'select',
            label: 'Brand',
            control: 'Brand',
            options: res.Brands
          },
        ],
        [
          {
            type: 'input',
            label: 'Bank Name',
            control: 'BankName'
          },
          {
            type: 'selectWithManuallyAddableOptions',
            label: 'Country',
            control: 'Country',
            options: res.Countries
          }
        ],
        [
          {
            type: 'selectWithManuallyAddableOptions',
            label: 'Country Iso',
            control: 'CountryIso',
            options: res.CountriesIso
          },
          {
            type: 'selectWithManuallyAddableOptions',
            label: 'Country2 Iso',
            control: 'Country2Iso',
            options: res.Countries2Iso
          }
        ],
        [
          {
            type: 'selectWithManuallyAddableOptions',
            label: 'Country3 Iso',
            control: 'Country3Iso',
            options: res.Countries3Iso
          },
          {
            type: 'input',
            label: 'Bin Type',
            control: 'BinType'
          },
        ],
        [
          {
            type: 'input',
            label: 'Bin Level',
            control: 'BinLevel'
          },
        ]
      ];
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const newBin = {
              ...dialog.componentInstance.FormGroup.getRawValue(),
            };
            this.message = 'Adding Bin...';
            this.admin.addBin(newBin).then(res => {
              this.BinList.push(res);
              this.dataSource = new MatTableDataSource<BinInfo>(this.BinList);
              this.dataSource.paginator = this.paginator;
              this.message = null;
            });
          }
        });
    });
  }

  deleteBin(bin: BinInfo) {
    this.message = 'Deleting Bin...';
    const deletedBin = bin.Bin;
    this.admin.deleteBin(deletedBin).then(() => {
      const index = this.BinList.findIndex(bin => bin.Bin === deletedBin);
      this.BinList.splice(index, 1);
      this.dataSource = new MatTableDataSource<BinInfo>(this.BinList);
      this.dataSource.paginator = this.paginator;
      this.message = null;
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
}
