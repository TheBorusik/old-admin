import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
// region Components import
import {AuthComponent} from './_components/auth/auth.component';
import {ErrorComponent} from './_components/error/error.component';
import {NotFoundComponent} from './_components/not-found/not-found.component';
import {RootComponent} from './_components/root/root.component';
import {WelcomeComponent} from './_components/root/welcome/welcome.component';
import {TransactionsComponent} from './_components/root/transactions/transactions.component';
import {WfmComponent} from './_components/root/wfm/wfm.component';
import {ConfigureComponent} from './_components/root/wfm/configure/configure.component';
import {StageComponent} from './_components/root/wfm/configure/stage/stage.component';
// endregion

const routes: Routes = [
  {
    path: '', component: AuthComponent
  },
  {
    path: 'home', component: RootComponent,
    children: [
      {
        path: '', component: WelcomeComponent
      },
      {
        path: 'wfm', component: WfmComponent,
        children: [
          {
            path: 'configure/:id', component: ConfigureComponent,
            children: [
              {
                path: 'stage/:id', component: StageComponent
              }
            ]
          }
        ]
      },
      {
        path: 'transactions', component: TransactionsComponent
      }
    ]
  },
  {
    path: 'error', component: ErrorComponent
  },
  {
    path: '**', component: NotFoundComponent
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
