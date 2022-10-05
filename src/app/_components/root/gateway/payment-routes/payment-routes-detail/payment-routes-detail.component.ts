import {Component, OnDestroy, OnInit} from '@angular/core';
import {PaymentRoute, PaymentRouteRule} from '../../../../../_services/admin-area/admin-area.service';
import {FormBuilder, Validators} from '@angular/forms';
import {PaymentRoutesComponent} from '../payment-routes.component';
import {MatTableDataSource} from '@angular/material/table';
import {map, startWith} from 'rxjs/operators';

@Component({
  selector: 'app-payment-routes-detail',
  templateUrl: './payment-routes-detail.component.html',
  styleUrls: ['./payment-routes-detail.component.scss']
})
export class PaymentRoutesDetailComponent implements OnInit, OnDestroy {
  Route: PaymentRoute;
  dataSource: MatTableDataSource<PaymentRouteRule>;
  displayedColumns = ['Priority', 'Name', 'TerminalAccessId', 'Rules'];
  Terminals: {
    Id: number;
    Name: string;
  }[] = [];

  constructor(public paymentRoutes: PaymentRoutesComponent, private formBuilder: FormBuilder) {
  }

  ngOnInit(): void {
    if (!this.paymentRoutes.DetailRoute) {
      this.goBack();
    } else {
      this.Route = JSON.parse(JSON.stringify(this.paymentRoutes.DetailRoute));
      this.updateView();
      // this.dataSource = new MatTableDataSource<PaymentRouteRule>(this.Route.Rules);
      this.paymentRoutes.showDetails = true;
    }
  }

  addTerminal() {
    const MercId = this.paymentRoutes.PaymentRoutesFilter.value.MercId;
    const dialog = this.paymentRoutes.app.dialogue('Templates', 'add_circle',
      `Add Terminal for Payment Rout: ${this.Route.Id}`, null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Add'
      });
    dialog.componentInstance.FormGroup = this.formBuilder.group({
      Provider: [null, Validators.required],
      TerminalAccessId: [null, Validators.required],
      Priority: [100, Validators.required]
    });
    const filteredTerminals = dialog.componentInstance.FormGroup.get('Provider').valueChanges
      .pipe(
        startWith(''),
        map(provider => provider ? this._filtrateTerminals(true, provider['Terminals'], 'Enabled') : [])
      );
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Provider',
          control: 'Provider',
          options: this.paymentRoutes.Providers,
          fullValue: true,
          prop: 'Name'
        },
        {
          type: 'select',
          label: 'Terminal',
          control: 'TerminalAccessId',
          options: filteredTerminals,
          async: true,
          prop: 'Id',
          propName: 'Name',
        },
        {
          type: 'number',
          label: 'Priority',
          control: 'Priority',
          max: 100,
          min: 1,
          placeholder: 'Min 1, Max 100'
        }
      ],
    ];
    setTimeout(() => {
      dialog.componentInstance.FormGroup.get('Provider').setValue(this.paymentRoutes.Providers[0]);
    });
    dialog.afterClosed()
      .subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const newRule = {
            MercId,
            PaymentRouteId: this.Route.Id,
            ...dialog.componentInstance.FormGroup.value,
          };
          delete newRule.Provider;
          this.paymentRoutes.admin.addPaymentRouteRule(newRule).then(result => {
            this.paymentRoutes.TerminalAccesses.forEach(TerminalAccess => {
              if (result.TerminalAccessId === TerminalAccess.Id) {
                if (this.paymentRoutes.Providers) {
                  this.paymentRoutes.Providers.forEach(provider => {
                    provider.Terminals.forEach(terminal => {
                      if (TerminalAccess.Id === terminal.Id) {
                        TerminalAccess['Provider'] = provider.Name;
                      }
                    });
                  });
                }
                result.TerminalAccess = TerminalAccess;
              }
            });
            this.Route.Rules.push(result);
            this.updateView();
          });
        }
      });
  }

  removeTerminal(Rule: PaymentRouteRule) {
    const MercId = this.paymentRoutes.PaymentRoutesFilter.value.MercId;
    const dialog = this.paymentRoutes.app.dialogue('Templates', 'delete_forever',
      `Do you want to delete a Terminal "${Rule.TerminalAccessId} - ${Rule.TerminalAccess.Name}" ?`, null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.paymentRoutes.admin.deletePaymentRouteRule(MercId, Rule).then(() => {
          this.Route.Rules.forEach((item, i) => {
            if (Rule.Id === item.Id) {
              this.Route.Rules.splice(i, 1);
            }
          });
          this.updateView();
        });
      }
    });
  }

  setRulePriority(rule: PaymentRouteRule, direction: 'Up' | 'Down') {
    const priority = rule.Priority;
    rule.Conflict = false;
    switch (direction) {
      case 'Up': {
        rule.Priority++;
        break;
      }
      case 'Down': {
        rule.Priority--;
        break;
      }
    }
    const MercId = this.paymentRoutes.PaymentRoutesFilter.value.MercId;
    this.paymentRoutes.admin.setPriorityPaymentRouteRule(MercId, rule).then(result => {
      rule.Priority = result.Priority;
      this.updateView();
    }).catch(() => {
      rule.Priority = priority;
    });
  }

  editRules(Rule: PaymentRouteRule) {
    const MercId = this.paymentRoutes.PaymentRoutesFilter.value.MercId;
    const dialog = this.paymentRoutes.app.dialogue('Rules', 'edit_note',
      `Edit Rules for Terminal ${Rule.TerminalAccess.Id} - ${Rule.TerminalAccess.Name}`, null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Save'
      });
    dialog.componentInstance.CardCategories = this.paymentRoutes.CardCategories;
    dialog.componentInstance.CardBrands = this.paymentRoutes.CardBrands;
    dialog.componentInstance.CardCountries = this.paymentRoutes.CardCountries;
    dialog.componentInstance.CardTypes = this.paymentRoutes.CardTypes;
    dialog.componentInstance.FormGroup = this.formBuilder.group({
      PaymentSystems: [Rule.PaymentSystems],
      CardTypes: [Rule.CardTypes],
      CardCategories: [Rule.CardCategories],
      CardBanks: [Rule.CardBanks],
      IPCountries: [Rule.IPCountries],
      BinCountries: [Rule.BinCountries],
      BinList: [Rule.BinList],

      MinAmount: [Rule.MinAmount],
      MaxAmount: [Rule.MaxAmount],
      FixAmount: [Rule.FixAmount],

      SuccessCardCount: [Rule.CardCount?.Success],
      FailedCardCount: [Rule.CardCount?.Failed],
      PeriodCardCount: [Rule.CardCount?.Period],

      SuccessTerminalCount: [Rule.TerminalCount?.Success],
      FailedTerminalCount: [Rule.TerminalCount?.Failed],
      PeriodTerminalCount: [Rule.TerminalCount?.Period]
    });
    dialog.componentInstance.setAmountRules(dialog.componentInstance.FormGroup);
    dialog.componentInstance.setCountRules(dialog.componentInstance.FormGroup);
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateRule = {
          MercId,
          ...Rule,
          ...dialog.componentInstance.FormGroup.value,
        };

        updateRule.CardCount = updateRule.PeriodCardCount && updateRule.SuccessCardCount && updateRule.FailedCardCount ? {
          Success: updateRule.SuccessCardCount,
          Failed: updateRule.FailedCardCount,
          Period: updateRule.PeriodCardCount
        } : updateRule.PeriodCardCount && updateRule.SuccessCardCount && !updateRule.FailedCardCount ? {
          Success: updateRule.SuccessCardCount,
          Period: updateRule.PeriodCardCount,
          FailedCounterId: updateRule.CardCount?.FailedCounterId
        } : updateRule.PeriodCardCount && !updateRule.SuccessCardCount && updateRule.FailedCardCount ? {
          Failed: updateRule.FailedCardCount,
          Period: updateRule.PeriodCardCount,
          SuccessCounterId: updateRule.CardCount?.SuccessCounterId,
        } : !updateRule.PeriodCardCount && !updateRule.SuccessCardCount && !updateRule.FailedCardCount && updateRule.CardCount?.SuccessCounterId && updateRule.CardCount?.FailedCounterId ? {
          SuccessCounterId: updateRule.CardCount?.SuccessCounterId,
          FailedCounterId: updateRule.CardCount?.FailedCounterId
        } : null;
        delete updateRule.SuccessCardCount;
        delete updateRule.FailedCardCount;
        delete updateRule.PeriodCardCount;

        updateRule.TerminalCount = updateRule.PeriodTerminalCount && updateRule.SuccessTerminalCount && updateRule.FailedTerminalCount ? {
          Success: updateRule.SuccessTerminalCount,
          Failed: updateRule.FailedTerminalCount,
          Period: updateRule.PeriodTerminalCount
        } : updateRule.PeriodTerminalCount && updateRule.SuccessTerminalCount && !updateRule.FailedTerminalCount ? {
          Success: updateRule.SuccessTerminalCount,
          Period: updateRule.PeriodTerminalCount,
          FailedCounterId: updateRule.TerminalCount?.FailedCounterId
        } : updateRule.PeriodTerminalCount && !updateRule.SuccessTerminalCount && updateRule.FailedTerminalCount ? {
          Failed: updateRule.FailedTerminalCount,
          Period: updateRule.PeriodTerminalCount,
          SuccessCounterId: updateRule.TerminalCount?.SuccessCounterId,
        } : !updateRule.PeriodTerminalCount && !updateRule.SuccessTerminalCount && !updateRule.FailedTerminalCount && updateRule.TerminalCount?.SuccessCounterId && updateRule.TerminalCount?.FailedCounterId ? {
          SuccessCounterId: updateRule.TerminalCount?.SuccessCounterId,
          FailedCounterId: updateRule.TerminalCount?.FailedCounterId
        } : null;
        delete updateRule.SuccessTerminalCount;
        delete updateRule.FailedTerminalCount;
        delete updateRule.PeriodTerminalCount;

        delete updateRule.TerminalAccess;
        delete updateRule.BinCountriesView;
        delete updateRule.IPCountriesView;
        delete updateRule.Conflict;
        this.paymentRoutes.admin.updatePaymentRouteRule(updateRule).then(result => {
          this.Route.Rules.forEach(rule => {
            if (rule.Id === Rule.Id) {
              Object.assign(rule, result);
            }
          });
          this.updateView();
        });
      }
    });
  }

  updateView() {
    this.Route.Rules.forEach(item => {
      this.Route.Rules.forEach(rule => {
        if (item.Id !== rule.Id && item.Priority === rule.Priority && item.TerminalAccessId === rule.TerminalAccessId) {
          item.Conflict = true;
          rule.Conflict = true;
        }
      });
    });
    this.paymentRoutes.updateRouteView(this.Route);
    this.dataSource = new MatTableDataSource<PaymentRouteRule>(this.Route.Rules);
    Object.assign(this.paymentRoutes.DetailRoute, this.Route);
  }

  goBack() {
    this.Route = null;
    this.paymentRoutes.showDetails = false;
    this.paymentRoutes.app.navigate('home/gateway/payment_routes');
  }

  ngOnDestroy() {
    this.Route = null;
    this.paymentRoutes.showDetails = false;
  }

  private _filtrateTerminals(value, array, key): { Id: number; Name: string; }[] {
    const filterValue = typeof value === 'string' ? value.toLowerCase() : value;
    return array.filter(option => typeof value === 'string' ? option[key].toLowerCase().includes(filterValue) : option[key] === filterValue);
  }
}
