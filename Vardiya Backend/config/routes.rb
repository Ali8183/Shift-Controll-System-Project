Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :employees do
        collection do
          get :search
          get :by_department
        end
      end

      resources :shifts do
        collection do
          get :upcoming
          get :by_date_range
          get :by_status
          get :by_type
          get :statistics
        end
        member do
          get :assignments
          get :available_employees
        end
      end

      resources :shift_assignments do
        collection do
          get :by_employee
          get :by_shift
          get :pending
        end
        member do
          post :confirm
          post :cancel
        end
      end
    end
  end

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check
end
