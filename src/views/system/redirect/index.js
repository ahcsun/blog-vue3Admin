export default {
  beforeRouteEnter(to, from, next) {
    next((vm) => {
      vm.$router.replace(JSON.parse(from.params.route));
    });
  },
  render() {
    return null;
  },
};
