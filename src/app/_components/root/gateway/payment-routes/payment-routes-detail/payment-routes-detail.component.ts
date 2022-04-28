import {Component, OnDestroy, OnInit} from '@angular/core';
import {PaymentRoute, PaymentRouteRule} from '../../../../../_services/admin-area/admin-area.service';
import {FormBuilder, Validators} from '@angular/forms';
import {PaymentRoutesComponent} from '../payment-routes.component';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-payment-routes-detail',
  templateUrl: './payment-routes-detail.component.html',
  styleUrls: ['./payment-routes-detail.component.scss']
})
export class PaymentRoutesDetailComponent implements OnInit, OnDestroy {
  Route: PaymentRoute;
  dataSource: MatTableDataSource<PaymentRouteRule>;
  displayedColumns = ['Priority', 'Name', 'TerminalAccessId', 'Rules'];

  constructor(public paymentRoutes: PaymentRoutesComponent, private formBuilder: FormBuilder) {
  }

  ngOnInit(): void {
    if (!this.paymentRoutes.DetailRoute) {
      this.goBack();
    } else {
      this.Route = JSON.parse(JSON.stringify(this.paymentRoutes.DetailRoute));
      this.updateView();
      this.dataSource = new MatTableDataSource<PaymentRouteRule>(this.Route.Rules);
      this.paymentRoutes.showDetails = true;
    }
  }

  addTerminal(TerminalForm?) {
    // this.paymentRoutes.routeDrawerTitle = 'Add Terminal';
    // this.paymentRoutes.TerminalForm = TerminalForm ? TerminalForm : this.formBuilder.group({
    //   Provider: [this.paymentRoutes.Providers[0], Validators.required],
    //   Terminal: [null, Validators.required],
    //   Priority: [null, Validators.required]
    // });
    // this.paymentRoutes.routeDrawer.open();
    // this.paymentRoutes.app.isBackdrop = true;
    // const sub = this.paymentRoutes.routeDrawer.closedStart.subscribe(() => {
    //   this.paymentRoutes.app.isBackdrop = false;
    //   if (this.paymentRoutes.TerminalForm?.value) {
    //     const newRule = {
    //       PaymentRouteId: this.Route.Id,
    //       TerminalAccessId: this.paymentRoutes.TerminalForm.get('Terminal').value.Id,
    //       Priority: this.paymentRoutes.TerminalForm.get('Priority').value,
    //     };
    //     this.paymentRoutes.admin.addPaymentRouteRule(newRule).then(result => {
    //       this.paymentRoutes.TerminalAccesses.forEach(TerminalAccess => {
    //         if (result.TerminalAccessId === TerminalAccess.Id) {
    //           if (this.paymentRoutes.Providers) {
    //             this.paymentRoutes.Providers.forEach(provider => {
    //               provider.Terminals.forEach(terminal => {
    //                 if (TerminalAccess.Id === terminal.Id) {
    //                   TerminalAccess['Provider'] = provider.Name;
    //                 }
    //               });
    //             });
    //           }
    //           result.TerminalAccess = TerminalAccess;
    //         }
    //       });
    //       this.Route.Rules.push(result);
    //       this.updateView();
    //       this.paymentRoutes.TerminalForm = null;
    //     });
    //   }
    //   sub.unsubscribe();
    // });
  }

  removeTerminal(Rule: PaymentRouteRule) {
    // const dialog = this.paymentRoutes.app.dialogue('SubmitWarn', null,
    //   `Confirm deletion`, `Do you want to delete a terminal "${Rule.TerminalAccessId} - ${Rule.TerminalAccess.Name}" ?`, null, {Submit: 'Yes, delete'});
    // dialog.afterClosed().subscribe(() => {
    //   if (dialog.componentInstance.Submit) {
    //     this.paymentRoutes.personalArea.deletePaymentRouteRule(Rule).then(() => {
    //       this.Route.Rules.forEach((item, i) => {
    //         if (Rule.Id === item.Id) {
    //           this.Route.Rules.splice(i, 1);
    //         }
    //       });
    //       this.updateView();
    //     });
    //   }
    // });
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
    // this.paymentRoutes.routeDrawerTitle = 'Edit Rules';
    // this.paymentRoutes.RuleForm = this.formBuilder.group({
    //   BinList: [Rule.BinList],
    //
    //   PaymentSystems: [Rule.PaymentSystems],
    //   CardTypes: [Rule.CardTypes],
    //   CardCategories: [Rule.CardCategories],
    //   CardBanks: [Rule.CardBanks],
    //   MinAmount: [Rule.MinAmount],
    //   MaxAmount: [Rule.MaxAmount],
    //   FixAmount: [Rule.FixAmount],
    //
    //   IPCountries: [Rule.IPCountries],
    //   BinCountries: [Rule.BinCountries]
    // });
    // this.paymentRoutes.setAmountRules();
    // this.paymentRoutes.routeDrawer.open();
    // this.paymentRoutes.app.isBackdrop = true;
    // const sub = this.paymentRoutes.routeDrawer.closedStart.subscribe(() => {
    //   this.paymentRoutes.app.isBackdrop = false;
    //   if (this.paymentRoutes.RuleForm?.value) {
    //     const updateRule = {
    //       ...Rule,
    //       ...this.paymentRoutes.RuleForm.value,
    //     };
    //     delete updateRule.TerminalAccess;
    //     delete updateRule.BinCountriesView;
    //     delete updateRule.IPCountriesView;
    //     delete updateRule.Conflict;
    //     this.paymentRoutes.personalArea.updatePaymentRouteRule(updateRule).then(result => {
    //       this.Route.Rules.forEach(rule => {
    //         if (rule.Id === Rule.Id) {
    //           Object.assign(rule, result);
    //         }
    //       });
    //       this.updateView();
    //       this.paymentRoutes.RuleForm = null;
    //     });
    //   }
    //   sub.unsubscribe();
    // });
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
    // this.paymentRoutes.closeRouteDrawer();
  }

}
