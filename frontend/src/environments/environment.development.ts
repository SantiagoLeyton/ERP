// ng serve usa este archivo. Docker local expone el API en 8081 (ver backend/docker-compose.yml).
// En EC2 suele ser :8080 según tu Security Group.
export const environment = {
  production: false,
  apiUrl: 'http://3.138.184.142:8080'
};