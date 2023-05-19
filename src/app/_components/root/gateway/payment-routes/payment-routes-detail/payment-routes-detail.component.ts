import {Component, OnDestroy, OnInit} from '@angular/core';
import {
  AdminAreaService,
  PaymentRoute,
  PaymentRouteRule,
  Terminal
} from '../../../../../_services/admin-area/admin-area.service';
import {FormBuilder} from '@angular/forms';
import {PaymentRoutesComponent} from '../payment-routes.component';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-payment-routes-detail',
  templateUrl: './payment-routes-detail.component.html',
  styleUrls: ['./payment-routes-detail.component.scss']
})
export class PaymentRoutesDetailComponent implements OnInit, OnDestroy {
  Route: PaymentRoute;
  dataSource: MatTableDataSource<{
    Rule: PaymentRouteRule,
    Provider: string;
    Terminal: Terminal
  }>;
  displayedColumns = ['Priority', 'Name', 'TerminalAccessId', 'Rules'];
  Terminals: {
    Id: number;
    Name: string;
  }[] = [];

  Providers: {
    Id: number;
    Name: string;
    Terminals: {
      Id: number;
      Name: string;
      Enabled: boolean;
    }[];
  }[];
  CardCategories: { Name: string }[];
  CardBrands: { Name: string }[];
  CardCountries: { Alpha3: string; Name: string }[];
  CardTypes: { Name: string }[];
  BinList: { BankName: string; Bin: number }[];
  CardBanks: { Name: string }[];


  constructor(public paymentRoutes: PaymentRoutesComponent, private formBuilder: FormBuilder, public admin: AdminAreaService) {
  }

  ngOnInit(): void {
    if (!this.paymentRoutes.DetailRoute) {
      this.goBack();
    } else {
      this.Route = JSON.parse(JSON.stringify(this.paymentRoutes.DetailRoute));
      this.updateView();
      this.paymentRoutes.showDetails = true;
    }
  }

  removeTerminal(Rules: { Rule: PaymentRouteRule, Provider: string; Terminal: Terminal }) {
    const MercId = this.paymentRoutes.PaymentRoutesFilter.value.MercId;
    const dialog = this.paymentRoutes.app.dialogue('Templates', 'delete_forever',
      `Do you want to delete a Terminal "${Rules.Terminal.Id} - ${Rules.Terminal.Name}" ?`, null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.paymentRoutes.admin.deletePaymentRouteRule(MercId, Rules.Rule).then(() => {
          this.Route.Rules.forEach((item, i) => {
            if (Rules.Rule.Id === item.Rule.Id) {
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
    this.admin.getPaymentRouteRuleRelatedData(MercId, this.paymentRoutes.DetailRoute, Rule.Id)
      .then(RelatedData => {
        this.Providers = RelatedData.Providers;
        this.CardCategories = RelatedData.CardCategories;
        this.CardBrands = RelatedData.CardBrands;
        this.CardCountries = RelatedData.CardCountries;
        this.CardTypes = RelatedData.CardTypes;
        this.CardBanks = RelatedData.CardBanks;
        this.BinList = RelatedData.BinList;
        const dialog = this.paymentRoutes.app.dialogue('Rules', 'edit_note',
          `Edit Rules for Terminal ${Rule.TerminalAccess.Id} - ${Rule.TerminalAccess.Name}`, null, null, {
            width: '40%',
            Theme: 'accent',
            Submit: 'Save'
          });
        dialog.componentInstance.CardCategories = this.CardCategories;
        dialog.componentInstance.CardBrands = this.CardBrands;
        dialog.componentInstance.CardCountries = this.CardCountries;
        dialog.componentInstance.CardTypes = this.CardTypes;
        dialog.componentInstance.CardBanksInfo = this.CardBanks;
        dialog.componentInstance.BinsInfo = this.BinList;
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
                if (rule.Rule.Id === Rule.Id) {
                  Object.assign(rule.Rule, result);
                }
              });
              this.updateView();
            });
          }
        });
      });
  }

  updateView() {
    this.Route.Rules.forEach(item => {
      this.Route.Rules.forEach(rule => {
        if (item.Rule.Id !== rule.Rule.Id && item.Rule.Priority === rule.Rule.Priority && item.Rule.TerminalAccessId === rule.Rule.TerminalAccessId) {
          item.Rule.Conflict = true;
          rule.Rule.Conflict = true;
        }
      });
    });
    this.paymentRoutes.updateRouteView(this.Route);
    this.dataSource = new MatTableDataSource<{ Rule: PaymentRouteRule, Provider: string; Terminal: Terminal }>(this.Route.Rules);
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
